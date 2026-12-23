import { useLayoutEffect, useRef, useState } from 'react'
import { useToday } from '../data/day.js'
import { setDraft, setState, useStore } from '../data/store.js'
import { calm } from '../motion/calm.js'
import { fade } from '../motion/fly.js'
import { Nav } from '../ui/Nav.jsx'
import { places } from '../ui/route.js'
import { say } from '../ui/say.js'
import { Sheet } from '../ui/Sheet.jsx'
import { DAYS, doneCount, makePlan, nextDay, PER_PLANET, tick, todayIndex } from './plan.js'
import { layOut } from './path.js'
import { Planet } from './Planet.jsx'
import { Rocket } from './Rocket.jsx'

export function Roadmap() {
  const today = useToday()
  const plan = useStore((s) => s.plan)
  const goal = useStore((s) => s.drafts.goal) ?? ''
  const index = todayIndex(plan, today)
  const [picked, setPicked] = useState(null)
  const [sure, setSure] = useState(false)
  const [width, setWidth] = useState(0)
  const screen = useRef(null)
  const path = useRef(null)
  const goalBox = useRef(null)

  const map = width > 0 && layOut(width)
  const next = nextDay(plan)
  const done = doneCount(plan)
  const chosen = picked ?? (index < 0 ? DAYS - 1 : index)
  const day = plan.days[chosen]

  useLayoutEffect(() => {
    fade(screen.current)
    const measure = () => setWidth(path.current.clientWidth)
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(path.current)
    return () => sizes.disconnect()
  }, [])

  function showDay(d, smooth) {
    const top = path.current.offsetTop + layOut(path.current.clientWidth).days[d].y - innerHeight * 0.45
    scrollTo({ top: Math.max(0, top), behavior: smooth && !calm.on ? 'smooth' : 'instant' })
  }
  // The first time you come here, start at today.
  const ready = width > 0
  useLayoutEffect(() => {
    if (ready && places.roadmap == null) showDay(chosen)
  }, [ready])

  function change() {
    const old = plan
    setState({ plan: makePlan(goal) })
    setPicked(null)
    setSure(false)
    document.activeElement?.blur()
    showDay(0)
    say(`Your ${goal.trim()} plan is ready.`, { label: 'Undo', run: () => setState({ plan: old }) })
  }

  function submit(e) {
    e.preventDefault()
    if (!goal.trim()) return goalBox.current.focus()
    if (done > 0) setSure(true)
    else change()
  }

  function newGoal() {
    scrollTo({ top: 0, behavior: calm.on ? 'instant' : 'smooth' })
    goalBox.current.focus({ preventScroll: true })
  }

  const setDone = (value) => {
    setState((s) => ({ plan: tick(s.plan, chosen, value) }))
    setPicked(chosen)
  }

  let action
  if (day.doneOn) action = ['Undo', 'plain', () => setDone(null)]
  else if (chosen === index) action = ['Done', 'main', () => setDone(today)]
  else
    action = [
      'Go to today',
      'plain',
      () => {
        setPicked(null)
        showDay(index, true)
      },
    ]

  return (
    <section className="screen roadmap" ref={screen}>
      <header>
        <div>
          <h1>
            <span>{plan.goal}</span> <span className="tag">Sample</span>
          </h1>
          <p>
            Roadmap, {done} of {DAYS} days done
          </p>
        </div>
        <button className="pill" onClick={newGoal}>
          New goal
        </button>
      </header>

      <form className="goal" onSubmit={submit}>
        <input
          ref={goalBox}
          value={goal}
          onChange={(e) => setDraft('goal', e.target.value)}
          placeholder="Type your next goal"
          aria-label="Your next goal"
          autoComplete="off"
          maxLength={40}
          enterKeyHint="go"
        />
        <button className="big plain">Make plan</button>
      </form>

      <div className="path" ref={path} style={{ height: map?.height }}>
        {map && (
          <>
            <svg width={width} height={map.height} aria-hidden="true">
              {map.dots.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r="1.9" className={plan.days[d.day].doneOn ? 'done' : ''} />
              ))}
            </svg>
            {map.planets.map((p, i) => (
              <div key={i} className="planet" style={{ left: p.x, top: p.y }}>
                <Planet
                  kind={i}
                  live={i === Math.floor(Math.max(0, next) / PER_PLANET)}
                  reached={next < 0 || i * PER_PLANET <= next}
                />
                <h3>{plan.parts[i]}</h3>
              </div>
            ))}
            {map.days.map((spot, i) => {
              const state = i === index ? 'today' : plan.days[i].doneOn ? 'done' : ''
              return (
                <button
                  key={i}
                  className={`day ${state}`}
                  style={{ left: spot.x, top: spot.y }}
                  aria-pressed={i === chosen}
                  aria-label={`Day ${i + 1}, ${plan.days[i].title}${plan.days[i].doneOn ? ', done' : ''}${i === index ? ', today' : ''}`}
                  onClick={() => setPicked(i)}
                >
                  {i + 1}
                </button>
              )
            })}
            <Rocket spot={map.rocket(next < 0 ? DAYS - 1 : next)} />
          </>
        )}
      </div>

      <div className="dock">
        <div className="card">
          <div>
            <p>
              Day {chosen + 1}
              {day.doneOn ? ', done' : chosen === index ? ', today' : ''}
            </p>
            <h2>{day.title}</h2>
          </div>
          <button className={`big ${action[1]}`} onClick={action[2]}>
            {action[0]}
          </button>
        </div>
        <Nav />
      </div>

      {sure && (
        <Sheet title="Change your goal?" onClose={() => setSure(false)}>
          <p>
            Your {plan.goal} plan has {done} {done === 1 ? 'day' : 'days'} done. A new plan starts again from
            day 1.
          </p>
          <button className="big main wide" onClick={() => setSure(false)}>
            Keep {plan.goal}
          </button>
          <button className="big plain wide" onClick={change}>
            Start {goal.trim()}
          </button>
        </Sheet>
      )}
    </section>
  )
}
