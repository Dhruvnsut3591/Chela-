import { useSyncExternalStore } from 'react'
import { load, onOutsideChange, save } from './saving.js'
import { makePlan } from '../roadmap/plan.js'
import { say } from '../ui/say.js'

const START = {
  look: 'auto', // auto, light or dark
  motion: 'full', // full or calm
  plan: makePlan('GENAI'),
  dayType: { day: '', type: 'easy' },
  chats: {}, // agent name: list of turns
  drafts: {}, // half-typed text, so nothing is lost
  study: { subject: '', units: '', pyqs: '' },
}

// An answer that was still coming when the app closed will never arrive, so offer "Try again".
function wake(saved) {
  const chats = Object.fromEntries(
    Object.entries(saved.chats || {}).map(([agent, turns]) => [
      agent,
      turns.map((t) => (t.status === 'thinking' ? { ...t, status: 'failed' } : t)),
    ]),
  )
  return { ...START, ...saved, chats }
}

let state = wake(load())
let timer = 0
const listeners = new Set()
const tell = () => listeners.forEach((f) => f())

function saveNow() {
  if (!timer) return
  clearTimeout(timer)
  timer = 0
  if (!save(state)) say('This phone could not save that. Its storage may be full.')
}

export const getState = () => state

export function setState(change) {
  state = { ...state, ...(typeof change === 'function' ? change(state) : change) }
  timer ||= setTimeout(saveNow, 250)
  tell()
}

const subscribe = (f) => {
  listeners.add(f)
  return () => listeners.delete(f)
}

export const useStore = (pick) => useSyncExternalStore(subscribe, () => pick(state))

export const setDraft = (name, text) => setState((s) => ({ drafts: { ...s.drafts, [name]: text } }))

addEventListener('pagehide', saveNow)
document.addEventListener('visibilitychange', () => document.hidden && saveNow())
onOutsideChange(() => {
  state = { ...START, ...load() }
  tell()
})
