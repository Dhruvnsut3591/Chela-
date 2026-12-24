import { useSyncExternalStore } from 'react'
import { convert } from './convert.js'
import { load, onOutsideChange, save } from './saving.js'
import { NO_SYNC, stamp } from './things.js'
import { makePlan } from '../roadmap/plan.js'
import { say } from '../ui/say.js'

const START = {
  version: 2,
  look: 'auto', // auto, light or dark
  motion: 'full', // full or calm
  plans: [{ ...makePlan('GENAI'), id: 'first' }],
  planId: 'first', // the roadmap you opened last
  dayType: { day: '', type: 'easy' },
  chats: [], // { id, agent, skill, at, turns }
  works: [], // finished skill answers: { id, chatId, agent, skill, at, ask, answer }
  skillEdits: {}, // skill id: your own words
  typing: {}, // half-typed text by screen, so nothing is lost
  adding: {}, // what you added to it with the plus: see src/add/items.js
  study: { subject: '', units: '', pyqs: '' },
  sync: NO_SYNC, // what is already online: see things.js
}

const fill = (saved) => ({ ...START, ...convert(saved) })

// An answer that was still coming when the app closed will never arrive, so offer "Try again".
function wake(saved) {
  const state = fill(saved)
  const chats = state.chats.map((chat) => ({
    ...chat,
    turns: chat.turns.map((t) => (t.status === 'thinking' ? { ...t, status: 'failed' } : t)),
  }))
  // A file that was still being saved is not there either.
  const adding = Object.fromEntries(
    Object.entries(state.adding).map(([name, items]) => [name, items.filter((i) => !i.saving)]),
  )
  return { ...state, chats, adding }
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

function use(next) {
  state = next
  timer ||= setTimeout(saveNow, 250)
  tell()
}

// Everything you change goes through here, and gets the time of the change.
export const setState = (change) =>
  use(stamp(state, { ...state, ...(typeof change === 'function' ? change(state) : change) }))

// What comes from your online copy. It is not a change you made, so it gets no time.
export const takeOnline = (change) => use(change(state))

export const subscribe = (f) => {
  listeners.add(f)
  return () => listeners.delete(f)
}

export const useStore = (pick) => useSyncExternalStore(subscribe, () => pick(state))

export const setTyping = (name, text) => setState((s) => ({ typing: { ...s.typing, [name]: text } }))

export const changeAdding = (name, change) =>
  setState((s) => ({ adding: { ...s.adding, [name]: change(s.adding[name] || []) } }))

// Gives back what you added on a screen, and empties it there.
export function takeAdded(name) {
  const items = state.adding[name] || []
  if (items.length) changeAdding(name, () => [])
  return items
}

addEventListener('pagehide', saveNow)
document.addEventListener('visibilitychange', () => document.hidden && saveNow())
onOutsideChange(() => {
  state = fill(load())
  tell()
})
