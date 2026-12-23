import { titleOf } from '../add/items.js'
import { askAgent } from '../ai/router.js'
import { stepsFor } from '../ai/samples.js'
import { skillText } from '../ai/skills.js'
import { getState, setState } from '../data/store.js'
import { dayText } from '../data/day.js'
import { todayIndex } from '../roadmap/plan.js'

const find = (id) => getState().chats.find((c) => c.id === id)
const change = (id, edit) =>
  setState((s) => ({ chats: s.chats.map((c) => (c.id === id ? { ...c, ...edit(c) } : c)) }))
const changeTurn = (id, turnId, values) =>
  change(id, (c) => ({ turns: c.turns.map((t) => (t.id === turnId ? { ...t, ...values } : t)) }))

// Opens a chat with an agent, with or without a skill, and gives back its id.
// An empty chat of the same kind is used again, so they do not pile up.
export function openChat(agent, skill = null) {
  const empty = getState().chats.find((c) => c.agent === agent && c.skill === skill && !c.turns.length)
  if (empty) return empty.id
  const chat = { id: crypto.randomUUID(), agent, skill, at: Date.now(), turns: [] }
  setState((s) => ({ chats: [chat, ...s.chats] }))
  return chat.id
}

function context() {
  const { plans, planId, study } = getState()
  const plan = plans.find((p) => p.id === planId) || plans[0]
  const i = plan ? todayIndex(plan, dayText()) : -1
  return { study, today: i < 0 ? null : { goal: plan.goal, number: i + 1, title: plan.days[i].title } }
}

// The answer is saved even if you leave the chat while it is thinking.
async function answer(id, { id: turnId, ask: text, items = [] }) {
  const { agent, skill } = find(id)
  const follow = skill && { id: skill, text: skillText(skill, getState().skillEdits) }
  try {
    const reply = await askAgent({ agent, skill: follow, text, items, context: context() })
    if (!find(id)?.turns.some((t) => t.id === turnId)) return // the chat was deleted meanwhile
    changeTurn(id, turnId, { status: 'done', answer: reply })
    // Work made with a skill is also kept in Drafts, Past work.
    const ask = titleOf({ ask: text, items })
    const work = { id: turnId, chatId: id, agent, skill, at: Date.now(), ask, items, answer: reply }
    if (skill) setState((s) => ({ works: [work, ...s.works.filter((w) => w.id !== turnId)] }))
  } catch {
    changeTurn(id, turnId, { status: 'failed' })
  }
}

// items: what you added with the plus.
export function send(id, text, items = []) {
  const ask = text.trim()
  const chat = find(id)
  if ((!ask && !items.length) || !chat) return
  const turn = {
    id: crypto.randomUUID(),
    ask,
    items,
    steps: stepsFor(chat.agent, chat.skill, ask),
    status: 'thinking',
    answer: null,
  }
  change(id, (c) => ({ at: Date.now(), turns: [...c.turns, turn] }))
  answer(id, turn)
}

export function retry(id, turn) {
  changeTurn(id, turn.id, { status: 'thinking' })
  answer(id, turn)
}

// Takes something out of a saved list, and gives back a way to undo it.
export function takeOut(listName, id) {
  const at = getState()[listName].findIndex((x) => x.id === id)
  const old = getState()[listName][at]
  setState((s) => ({ [listName]: s[listName].filter((x) => x.id !== id) }))
  return () => {
    // An answer that was still coming when it was deleted will not arrive any more.
    const back = old.turns
      ? { ...old, turns: old.turns.map((t) => (t.status === 'thinking' ? { ...t, status: 'failed' } : t)) }
      : old
    setState((s) => ({ [listName]: [...s[listName].slice(0, at), back, ...s[listName].slice(at)] }))
  }
}
