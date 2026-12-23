// Turns things saved by an older Chela into today's shape, so nothing you did is lost.
const days = (list) => list.map((d) => ({ blog: '', video: '', ...d }))

export function convert(saved, now = Date.now()) {
  if (saved.version >= 2) return saved
  const { plan, chats, drafts, studyTool, ...rest } = saved
  const next = { ...rest, version: 2 }
  if (plan?.days) next.plans = [{ id: 'first', shape: 0, ...plan, days: days(plan.days) }]

  // One chat for each agent became a list of chats.
  if (chats && !Array.isArray(chats))
    next.chats = Object.entries(chats)
      .filter(([, turns]) => turns?.length)
      .map(([agent, turns]) => ({ id: `old-${agent.toLowerCase()}`, agent, skill: null, at: now, turns }))

  // Half-typed words, now kept by the name of their screen.
  if (drafts) {
    next.typing = { goal: drafts.goal || '' }
    for (const agent of ['Study', 'Assistant']) {
      const id = `old-${agent.toLowerCase()}`
      const screen = next.chats?.some((c) => c.id === id) ? `chat-${id}` : `agent-${agent.toLowerCase()}`
      next.typing[screen] = drafts[agent] || ''
    }
    if (drafts.home) next.typing['agent-assistant'] = drafts.home
  }
  return next
}
