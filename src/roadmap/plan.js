import { GENAI_DAYS, GENAI_PARTS } from '../ai/samples.js'

export const DAYS = 30
export const PER_PLANET = 6
export const SHAPES = 5 // how many dotted shapes a roadmap can have (see space.js)

// Until the real AI is connected, only GENAI has sample topic names. Other goals get plain numbers,
// because Chela never makes up topics.
export function makePlan(goal, shape = 0) {
  const known = /^(gen|generative)\s*ai$/i.test(goal.trim())
  return {
    id: crypto.randomUUID(),
    shape,
    goal: goal.trim(),
    parts: known ? GENAI_PARTS : GENAI_PARTS.map((_, i) => `Part ${i + 1}`),
    days: Array.from({ length: DAYS }, (_, i) => ({
      title: known ? GENAI_DAYS[i] : `Topic ${i + 1}`,
      doneOn: null,
      blog: '',
      video: '',
    })),
  }
}

// The first shape that no other roadmap has.
export const freeShape = (plans) => {
  const taken = new Set(plans.map((p) => p.shape))
  for (let i = 0; i < SHAPES; i++) if (!taken.has(i)) return i
  return plans.length % SHAPES
}

export const doneCount = (plan) => plan.days.filter((d) => d.doneOn).length

// The first day that is not done, or -1 when all are done.
export const nextDay = (plan) => plan.days.findIndex((d) => !d.doneOn)

// One task a day: a day finished today stays "today" until tomorrow.
export function todayIndex(plan, today) {
  const finished = plan.days.findLastIndex((d) => d.doneOn === today)
  return finished >= 0 ? finished : nextDay(plan)
}

export const changeDay = (plan, index, values) => ({
  ...plan,
  days: plan.days.map((d, i) => (i === index ? { ...d, ...values } : d)),
})
export const tick = (plan, index, doneOn) => changeDay(plan, index, { doneOn })

// A web address you typed, made safe to open. '' when empty, null when it is not a web address.
export function cleanLink(text) {
  const typed = text.trim()
  if (!typed) return ''
  try {
    const link = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`)
    const fine = /^https?:$/.test(link.protocol) && link.hostname.includes('.') && !link.username
    return fine ? link.href : null
  } catch {
    return null
  }
}
