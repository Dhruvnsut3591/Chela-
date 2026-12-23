import { GENAI_DAYS, GENAI_PARTS } from '../ai/samples.js'

export const DAYS = 30
export const PER_PLANET = 6

// Until the real AI is connected, only GENAI has sample topic names. Other goals get plain numbers,
// because Chela never makes up topics.
export function makePlan(goal) {
  const known = /^(gen|generative)\s*ai$/i.test(goal.trim())
  return {
    goal: goal.trim(),
    parts: known ? GENAI_PARTS : GENAI_PARTS.map((_, i) => `Part ${i + 1}`),
    days: Array.from({ length: DAYS }, (_, i) => ({
      title: known ? GENAI_DAYS[i] : `Topic ${i + 1}`,
      doneOn: null,
    })),
  }
}

export const doneCount = (plan) => plan.days.filter((d) => d.doneOn).length

// The first day that is not done, or -1 when all are done.
export const nextDay = (plan) => plan.days.findIndex((d) => !d.doneOn)

// One task a day: a day finished today stays "today" until tomorrow.
export function todayIndex(plan, today) {
  const finished = plan.days.findLastIndex((d) => d.doneOn === today)
  return finished >= 0 ? finished : nextDay(plan)
}

export const tick = (plan, index, doneOn) => ({
  ...plan,
  days: plan.days.map((d, i) => (i === index ? { ...d, doneOn } : d)),
})
