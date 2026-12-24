import { useSyncExternalStore } from 'react'
import { getPass, logOut, NO_LOGIN } from '../login/auth.js'
import { KEY, PLACE } from '../login/keys.js'
import { getState, subscribe, takeOnline } from './store.js'
import { changes, NO_SYNC, receive, restart } from './things.js'

// Online saving. The phone always comes first: Chela never waits for this, and works the same without it.
const SOON = 3000 // after a change
const LATER = [15e3, 60e3, 300e3, 900e3] // when it did not work: try again, less and less often
const AT_ONCE = 300e3 // the most to send in one go, in letters

// 'waiting': something is not online yet. 'saved': everything is. 'trouble': it did not work for a while.
let status = NO_LOGIN ? 'off' : 'waiting'
const listeners = new Set()
function show(next) {
  if (status === next) return
  status = next
  listeners.forEach((f) => f())
}
export const useOnline = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => status,
  )

async function ask(pass, body, closing) {
  const send = (token) =>
    fetch(`${PLACE}/rest/v1/rpc/sync_saved`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body,
      keepalive: closing && body.length < 20e3, // lets it finish while you leave the app
    })
  let answer = await send(pass.token)
  if (answer.status === 401) {
    const again = await getPass(true)
    if (again) answer = await send(again.token)
  }
  if (!answer.ok) throw new Error(`Online saving said ${answer.status}`)
  return answer.json()
}

let met = false // looked at the online copy since the app opened

// One round: send what changed here, get what is new there. Gives back true when nothing is left to do.
async function round(pass, closing) {
  if (getState().sync.owner !== pass.owner) {
    takeOnline((s) => ({ ...s, sync: { ...NO_SYNC, edits: s.sync.edits, owner: pass.owner } }))
    met = false
  }
  const { seq } = getState().sync
  const things = []
  const sent = {}
  let size = 0
  // A phone that is new here first looks at what is online, before it sends anything.
  for (const { sum, ...thing } of seq || met ? changes(getState()) : []) {
    size += JSON.stringify(thing).length
    if (things.length && size > AT_ONCE) break
    things.push(thing)
    sent[thing.name] = sum
  }
  const answer = await ask(pass, JSON.stringify({ since: seq, things }), closing)
  takeOnline((s) => (answer.top < seq ? restart(s) : receive(s, answer, sent)))
  met = true
  return !changes(getState()).length
}

let running = null
let timer = 0
let failed = 0

function plan(ms) {
  clearTimeout(timer)
  timer = setTimeout(sync, ms)
}

export function sync({ closing = false } = {}) {
  clearTimeout(timer)
  return (running ||= work(closing).finally(() => (running = null)))
}

async function work(closing) {
  try {
    const pass = await getPass()
    if (!pass) throw new Error('No login, or no internet')
    // Two devices can change things at the same moment, so it may take a few rounds.
    let done = false
    for (let i = 0; i < 30 && !done; i++) done = await round(pass, closing)
    failed = 0
    show(done ? 'saved' : 'waiting')
    if (!done) plan(LATER[0])
  } catch {
    failed++
    show(failed > 2 && navigator.onLine ? 'trouble' : 'waiting')
    plan(LATER[Math.min(failed, LATER.length) - 1])
  }
}

export function startOnline() {
  if (NO_LOGIN) return () => {}
  let old = getState()
  const stop = new AbortController()
  const { signal } = stop
  const quit = subscribe(() => {
    const now = getState()
    // Only your own changes get a time. Half-typed words stay on the phone.
    if (now.sync.edits !== old.sync.edits && Object.keys(now.sync.edits).length) {
      show('waiting')
      if (!running) plan(SOON)
    }
    old = now
  })
  addEventListener('online', () => sync(), { signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (!document.hidden) sync()
      else if (status !== 'saved') sync({ closing: true })
    },
    { signal },
  )
  plan(1500) // the app opens first
  return () => {
    stop.abort()
    quit()
    clearTimeout(timer)
  }
}

// Log out, but first give the last changes a moment to go online.
export async function leave() {
  await Promise.race([sync(), new Promise((done) => setTimeout(done, 4000))])
  await logOut()
}
