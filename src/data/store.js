import { useSyncExternalStore } from 'react'
import { convert } from './convert.js'
import { load, onOutsideChange, save } from './saving.js'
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
  study: { subject: '', units: '', pyqs: '' },
}

const fill = (saved) => ({ ...START, ...convert(saved) })

// An answer that was still coming when the app closed will never arrive, so offer "Try again".
function wake(saved) {
  const state = fill(saved)
  const chats = state.chats.map((chat) => ({
    ...chat,
    turns: chat.turns.map((t) => (t.status === 'thinking' ? { ...t, status: 'failed' } : t)),
  }))
  return { ...state, chats }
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

export const setTyping = (name, text) => setState((s) => ({ typing: { ...s.typing, [name]: text } }))

addEventListener('pagehide', saveNow)
document.addEventListener('visibilitychange', () => document.hidden && saveNow())
onOutsideChange(() => {
  state = fill(load())
  tell()
})
