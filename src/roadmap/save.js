// Changes to your roadmaps, in one place.
import { getState, setState } from '../data/store.js'
import { changeDay, makePlan } from './plan.js'

// A day was just finished, so the robot on Home may be happy about it.
export const cheer = { due: false }

const changePlan = (id, edit) => setState((s) => ({ plans: s.plans.map((p) => (p.id === id ? edit(p) : p)) }))

export function addPlan(goal, prompt, items) {
  const plan = makePlan(goal, prompt, items)
  setState((s) => ({ plans: [...s.plans, plan], planId: plan.id }))
  return plan.id
}

export const openPlan = (id) => getState().planId !== id && setState({ planId: id })
export const markDrawn = (id) => changePlan(id, (p) => ({ ...p, drawn: true }))
export const setLogo = (id, logo) => changePlan(id, (p) => ({ ...p, logo }))
export const setPrompt = (id, goal, prompt, items) =>
  changePlan(id, (p) => ({ ...p, goal: goal.trim(), prompt: prompt.trim(), items }))
export const setLinks = (id, day, links) => changePlan(id, (p) => changeDay(p, day, links))

export function setDone(id, day, doneOn) {
  changePlan(id, (p) => changeDay(p, day, { doneOn }))
  cheer.due = Boolean(doneOn)
}

// Gives back a way to undo it.
export function removePlan(id) {
  const { plans, planId } = getState()
  const at = plans.findIndex((p) => p.id === id)
  const rest = plans.filter((p) => p.id !== id)
  setState({ plans: rest, planId: planId === id ? (rest[0]?.id ?? '') : planId })
  return () =>
    setState((s) => ({ plans: [...s.plans.slice(0, at), plans[at], ...s.plans.slice(at)], planId: id }))
}
