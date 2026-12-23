import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useToday } from '../data/day.js'
import { getState, setTyping, useStore } from '../data/store.js'
import { calm } from '../motion/calm.js'
import { fade } from '../motion/fly.js'
import { Nav } from '../ui/Nav.jsx'
import { goTo } from '../ui/route.js'
import { DAYS, doneCount, todayIndex } from './plan.js'
import { addPlan } from './save.js'
import { getSpace } from './space.js'

// All your roadmaps, one at a time. The last one is always "New roadmap".
export function RoadmapList() {
  const today = useToday()
  const plans = useStore((s) => s.plans)
  const goal = useStore((s) => s.typing.goal) || ''
  const [at, setAt] = useState(() => {
    const { plans, planId } = getState()
    return Math.max(
      0,
      plans.findIndex((p) => p.id === planId),
    )
  })
  const screen = useRef(null)
  const host = useRef(null)
  const names = useRef(null)
  const goalBox = useRef(null)
  const now = Math.min(at, plans.length)
  const plan = plans[now]

  useEffect(() => {
    fade(screen.current)
    const leave = getSpace().mount(host.current)
    getSpace().jump()
    return leave
  }, [])

  const open = () => (plan ? goTo(`roadmap-${plan.id}`) : goalBox.current?.focus())
  useEffect(() =>
    getSpace().set(
      plans.map((p) => p.shape),
      now,
      setAt,
      open,
    ),
  )

  // Keep the chosen name in the middle of its row.
  useLayoutEffect(() => {
    const row = names.current
    const name = row.children[now]
    row.scrollTo({
      left: name.offsetLeft - (row.clientWidth - name.offsetWidth) / 2,
      behavior: calm.on ? 'instant' : 'smooth',
    })
  }, [now, plans.length])

  function create(e) {
    e.preventDefault()
    if (!goal.trim()) return goalBox.current.focus()
    const id = addPlan(goal)
    setTyping('goal', '')
    goTo(`roadmap-${id}`)
  }

  const index = plan ? todayIndex(plan, today) : -1
  const day = plan?.days[index]

  return (
    <section className="screen roadmaps" ref={screen}>
      <header>
        <div>
          <h1>Roadmaps</h1>
          <p>Swipe to see the next one</p>
        </div>
      </header>
      <div className="stage-box" ref={host} />
      <div className="details">
        {plan ? (
          <>
            <div className="title">
              <h2>{plan.goal}</h2>
              <span>
                {doneCount(plan)} of {DAYS} done
              </span>
            </div>
            <p>
              {day ? `Day ${index + 1}: ${day.title}${day.doneOn ? ', done' : ''}` : 'All 30 days are done'}
            </p>
            <button className="big main wide" onClick={open}>
              Open roadmap
            </button>
          </>
        ) : (
          <form onSubmit={create}>
            <div className="title">
              <h2>New roadmap</h2>
              <span>{DAYS} days</span>
            </div>
            <input
              ref={goalBox}
              value={goal}
              onChange={(e) => setTyping('goal', e.target.value)}
              placeholder="Type your goal"
              aria-label="Your goal"
              autoComplete="off"
              maxLength={40}
              enterKeyHint="go"
            />
            <button className="big main wide">Make roadmap</button>
          </form>
        )}
      </div>
      <div className="names" ref={names} role="group" aria-label="Your roadmaps">
        {[...plans.map((p) => p.goal), 'New roadmap'].map((name, i) => (
          <button key={plans[i]?.id || 'new'} aria-pressed={i === now} onClick={() => setAt(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="dock">
        <Nav />
      </div>
    </section>
  )
}
