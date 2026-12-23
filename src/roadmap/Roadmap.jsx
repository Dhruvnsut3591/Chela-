import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TASKS } from '../ai/samples.js'
import { useToday } from '../data/day.js'
import { setState, useStore } from '../data/store.js'
import { calm } from '../motion/calm.js'
import { fade } from '../motion/fly.js'
import { MOTION } from '../motion/timings.js'
import { Icon } from '../ui/Icon.jsx'
import { goBack, places } from '../ui/route.js'
import { say } from '../ui/say.js'
import { Switch } from '../ui/Switch.jsx'
import { DAYS, doneCount, nextDay, PER_PLANET, todayIndex } from './plan.js'
import { layOut } from './path.js'
import { LinkLogo, LinkSheet } from './Links.jsx'
import { Planet } from './Planet.jsx'
import { Rocket } from './Rocket.jsx'
import { markDrawn, openPlan, removePlan, setDone } from './save.js'

export function Roadmap({ id }) {
  const plan = useStore((s) => s.plans.find((p) => p.id === id))
  useEffect(() => {
    if (!plan) location.replace('#roadmap')
  }, [plan])
  return plan ? <Path plan={plan} /> : null
}

// Drag the path sideways and it turns in 3D. Up and down still scrolls the page.
function useTurn(path, world, spinners) {
  const drag = useRef(null)
  const moved = useRef(false)
  const set = (angle) => (world.current.style.transform = angle ? `rotateY(${angle}deg)` : '')
  function end() {
    if (!drag.current) return
    drag.current = null
    path.current.classList.remove('held')
    set(0)
  }
  return {
    onPointerDown(e) {
      moved.current = false
      if (e.isPrimary && !calm.on) drag.current = { x: e.clientX, last: e.clientX }
    },
    onPointerMove(e) {
      const d = drag.current
      if (!d) return
      const x = e.clientX - d.x
      if (!moved.current) {
        if (Math.abs(x) < 10) return
        moved.current = true
        path.current.setPointerCapture(e.pointerId)
        path.current.classList.add('held')
        // Look at the part you are touching, so the turn feels right anywhere on the long path.
        const middle = innerHeight / 2 - path.current.getBoundingClientRect().top
        path.current.style.perspectiveOrigin = `50% ${middle}px`
      }
      set(Math.max(-38, Math.min(38, x * 0.22)))
      spinners.current.forEach((spin) => spin((e.clientX - d.last) * 0.02))
      d.last = e.clientX
    },
    onPointerUp: end,
    onPointerCancel: end,
    onClickCapture(e) {
      if (!moved.current) return
      moved.current = false
      e.stopPropagation()
      e.preventDefault()
    },
  }
}

function Path({ plan }) {
  const today = useToday()
  const dayType = useStore((s) => s.dayType)
  const index = todayIndex(plan, today)
  const [picked, setPicked] = useState(null)
  const [links, setLinks] = useState(false)
  const [width, setWidth] = useState(0)
  const [first] = useState(!plan.drawn && !calm.on)
  const [burst, setBurst] = useState(null)
  const screen = useRef(null)
  const path = useRef(null)
  const world = useRef(null)
  const spinners = useRef(new Set())
  const turning = useTurn(path, world, spinners)

  const map = width > 0 && layOut(width)
  const next = nextDay(plan)
  const chosen = picked ?? (index < 0 ? DAYS - 1 : index)
  const day = plan.days[chosen]
  // Every new day starts as an easy day.
  const type = dayType.day === today ? dayType.type : 'easy'

  useLayoutEffect(() => {
    fade(screen.current)
    const measure = () => setWidth(path.current.clientWidth)
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(path.current)
    openPlan(plan.id)
    const timer = setTimeout(() => plan.drawn || markDrawn(plan.id), MOTION.path)
    return () => {
      sizes.disconnect()
      clearTimeout(timer)
    }
  }, [])

  function showDay(d, smooth) {
    const top = path.current.offsetTop + layOut(path.current.clientWidth).days[d].y - innerHeight * 0.38
    scrollTo({ top: Math.max(0, top), behavior: smooth && !calm.on ? 'smooth' : 'instant' })
  }
  // The first time you come here, start at today.
  const ready = width > 0
  useLayoutEffect(() => {
    if (ready && places[`roadmap-${plan.id}`] == null) showDay(chosen)
  }, [ready])

  function mark(doneOn) {
    setDone(plan.id, chosen, doneOn)
    setPicked(chosen)
    if (doneOn && !calm.on) setBurst({ day: chosen, key: Date.now() })
  }

  function remove() {
    // Leave the page first, then delete.
    const gone = () => say(`${plan.goal} is deleted.`, { label: 'Undo', run: removePlan(plan.id) })
    addEventListener('hashchange', gone, { once: true })
    goBack('roadmap')
  }

  const isToday = chosen === index
  return (
    <section className="screen roadmap" ref={screen}>
      <header>
        <button className="round" aria-label="Back" onClick={() => goBack('roadmap')}>
          <Icon name="back" size={26} />
        </button>
        <div>
          <h1>
            <span>{plan.goal}</span> <span className="tag">Sample</span>
          </h1>
          <p>
            {doneCount(plan)} of {DAYS} days done
          </p>
        </div>
        <button className="pill" onClick={remove}>
          Delete
        </button>
      </header>

      <div className={`path${first ? ' first' : ''}`} ref={path} style={{ height: map?.height }} {...turning}>
        <div className="world" ref={world}>
          {map && (
            <>
              <svg width={width} height={map.height} aria-hidden="true">
                {map.dots.map((d, i) => (
                  <circle
                    key={i}
                    cx={d.x}
                    cy={d.y}
                    r="1.9"
                    className={plan.days[d.day].doneOn ? 'done' : ''}
                    style={first ? { '--i': i } : undefined}
                  />
                ))}
              </svg>
              {map.planets.map((p, i) => (
                <div key={i} className="planet" style={{ left: p.x, top: p.y }}>
                  <Planet
                    kind={i}
                    live={i === Math.floor(Math.max(0, next) / PER_PLANET)}
                    reached={next < 0 || i * PER_PLANET <= next}
                    spinners={spinners}
                  />
                  <h3>{plan.parts[i]}</h3>
                </div>
              ))}
              {map.days.map((spot, i) => {
                const { title, doneOn } = plan.days[i]
                return (
                  <button
                    key={i}
                    className={`day ${i === index ? 'today' : doneOn ? 'done' : ''}`}
                    style={{ left: spot.x, top: spot.y, '--i': i * 4 }}
                    aria-pressed={i === chosen}
                    aria-label={`Day ${i + 1}, ${title}${doneOn ? ', done' : ''}${i === index ? ', today' : ''}`}
                    onClick={() => setPicked(i)}
                  >
                    {i + 1}
                  </button>
                )
              })}
              <Rocket spot={map.rocket(next < 0 ? DAYS - 1 : next)} />
              {burst && (
                <div
                  key={burst.key}
                  className="burst"
                  style={{ left: map.days[burst.day].x, top: map.days[burst.day].y }}
                  onAnimationEnd={(e) => e.target.dataset.last && setBurst(null)}
                >
                  {Array.from({ length: 16 }, (_, i) => (
                    <i key={i} style={{ '--a': `${i * 22.5}deg` }} data-last={i === 15 ? 1 : undefined} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="dock">
        <div className="card">
          <div className="what">
            <p>
              Day {chosen + 1}
              {day.doneOn ? ', done' : isToday ? ', today' : ''}
            </p>
            <h2>{day.title}</h2>
          </div>
          <LinkLogo kind="blog" link={day.blog} onAdd={() => setLinks(true)} />
          <LinkLogo kind="video" link={day.video} onAdd={() => setLinks(true)} />
          {(day.blog || day.video) && (
            <button className="round" aria-label="Change links" onClick={() => setLinks(true)}>
              <Icon name="edit" size={22} />
            </button>
          )}
        </div>
        {isToday && !day.doneOn && <p className="task">{TASKS[type].text}</p>}
        <div className="go">
          {isToday && !day.doneOn ? (
            <>
              <Switch
                label="What kind of day is it?"
                value={type}
                onChange={(value) => setState({ dayType: { day: today, type: value } })}
                options={[
                  ['easy', 'Easy', `${TASKS.easy.minutes} min`],
                  ['free', 'Free', `${TASKS.free.minutes} min`],
                ]}
              />
              <button className="big main" onClick={() => mark(today)}>
                Done
              </button>
            </>
          ) : (
            <>
              {day.doneOn && (
                <button className="big plain" onClick={() => mark(null)}>
                  Undo
                </button>
              )}
              {!isToday && index >= 0 && (
                <button
                  className="big plain"
                  onClick={() => {
                    setPicked(null)
                    showDay(index, true)
                  }}
                >
                  Go to today
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {links && <LinkSheet planId={plan.id} index={chosen} day={day} onClose={() => setLinks(false)} />}
    </section>
  )
}
