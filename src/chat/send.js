import { askAgent } from '../ai/router.js'
import { stepsFor } from '../ai/samples.js'
import { getState, setState } from '../data/store.js'
import { dayText } from '../data/day.js'
import { todayIndex } from '../roadmap/plan.js'

const change = (agent, edit) =>
  setState((s) => ({ chats: { ...s.chats, [agent]: edit(s.chats[agent] || []) } }))
const changeTurn = (agent, id, values) =>
  change(agent, (turns) => turns.map((t) => (t.id === id ? { ...t, ...values } : t)))

function context() {
  const { plan, study } = getState()
  const i = todayIndex(plan, dayText())
  return { study, today: i < 0 ? null : { number: i + 1, title: plan.days[i].title } }
}

// The answer is saved even if you leave the chat while it is thinking.
async function answer(agent, id, text) {
  try {
    changeTurn(agent, id, { status: 'done', answer: await askAgent({ agent, text, context: context() }) })
  } catch {
    changeTurn(agent, id, { status: 'failed' })
  }
}

export function send(agent, text) {
  const ask = text.trim()
  if (!ask) return
  const id = crypto.randomUUID()
  change(agent, (turns) => [
    ...turns,
    { id, ask, steps: stepsFor(agent, ask), status: 'thinking', answer: null },
  ])
  answer(agent, id, ask)
}

export function retry(agent, turn) {
  changeTurn(agent, turn.id, { status: 'thinking' })
  answer(agent, turn.id, turn.ask)
}

// Empties the chat, and gives back a way to undo it.
export function clearChat(agent) {
  const old = getState().chats[agent] || []
  change(agent, () => [])
  return () =>
    change(agent, (now) => [
      ...old.map((t) => (t.status === 'thinking' ? { ...t, status: 'failed' } : t)),
      ...now,
    ])
}
