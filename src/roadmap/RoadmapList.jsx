import { useEffect, useRef, useState } from 'react'
import { changeAdding, setTyping, takeAdded, useStore } from '../data/store.js'
import { fade, flyBack } from '../motion/fly.js'
import { Nav } from '../ui/Nav.jsx'
import { goTo, left } from '../ui/route.js'
import { logoFor, logoForGoal, PLUS } from './logos.js'
import { anyName, nameFor } from './name.js'
import { NewRoadmap } from './NewRoadmap.jsx'
import { getOrbit, NEW } from './orbit.js'
import { DAYS, doneCount, MOST_PLANS } from './plan.js'
import { RoadmapPanel } from './RoadmapPanel.jsx'
import { addPlan } from './save.js'

const NONE = []

// All your roadmaps in one orbit. Only the picture and the names: everything else opens after a tap.
export function RoadmapList() {
  // Two devices together can have more roadmaps than the orbit can hold. The others wait their turn.
  const all = useStore((s) => s.plans)
  const plans = all.slice(0, MOST_PLANS)
  const prompt = useStore((s) => s.typing.goal) || ''
  const items = useStore((s) => s.adding.goal) || NONE
  const named = useStore((s) => s.typing.goalName) // the name you typed. Until then Chela finds one in your prompt
  const [open, setOpen] = useState(null) // NEW, or the id of a roadmap
  const screen = useRef(null)
  const host = useRef(null)
  const names = useRef({})
  const plan = plans.find((p) => p.id === open)
  const full = plans.length >= MOST_PLANS

  useEffect(() => {
    fade(screen.current)
    const leave = getOrbit().mount(host.current)
    const { logo, rect } = left
    const from = left.screen === 'roadmap' && logo?.dataset.plan
    left.screen = null
    // The logo of the roadmap you come from goes back to its place.
    if (from) requestAnimationFrame(() => setTimeout(() => flyBack(logo, rect, getOrbit().rect(from))))
    return leave
  }, [])

  const name = named ?? nameFor(prompt)
  const plus = open === NEW && !full && name.trim() ? logoForGoal(name) : PLUS
  useEffect(() => {
    getOrbit().set(
      [{ id: NEW, logo: plus }, ...plans.map((p) => ({ id: p.id, logo: logoFor(p) }))].map((spot) => ({
        ...spot,
        label: names.current[spot.id],
      })),
      setOpen,
    )
  }, [all, plus])
  useEffect(() => {
    if (!open) getOrbit().show(null)
  }, [open])

  function openPath() {
    left.from = getOrbit().rect(plan.id)
    goTo(`roadmap-${plan.id}`)
  }

  const panel = { onClose: () => setOpen(null), onReady: (el) => getOrbit().show(open, el) }
  const label = (id) => ({ ref: (el) => void (names.current[id] = el), onClick: () => setOpen(id) })
  return (
    <section className="screen roadmaps" ref={screen}>
      <header>
        <h1>Roadmaps</h1>
      </header>
      <div className={`stage-box ${plans.length > 7 ? 'most' : plans.length > 3 ? 'many' : ''}`} ref={host}>
        <button {...label(NEW)}>
          <span>New{plans.length ? '' : ' roadmap'}</span>
        </button>
        {plans.map((p) => (
          <button key={p.id} {...label(p.id)} aria-label={`${p.goal}, ${doneCount(p)} of ${DAYS} days done`}>
            <span>{p.goal}</span>
          </button>
        ))}
      </div>
      <div className="dock">
        <Nav />
      </div>
      {plan && <RoadmapPanel plan={plan} onOpen={openPath} onDone={() => getOrbit().cheer()} {...panel} />}
      {open === NEW && (
        <NewRoadmap
          full={full}
          prompt={prompt}
          onPrompt={(text) => setTyping('goal', text)}
          items={items}
          onItems={(change) => changeAdding('goal', change)}
          name={name}
          onName={(text) => setTyping('goalName', text)}
          onMake={() => {
            addPlan(name.trim() || anyName(prompt), prompt, takeAdded('goal'))
            setTyping('goal', '')
            setTyping('goalName', undefined)
            setOpen(null)
          }}
          {...panel}
        />
      )}
    </section>
  )
}
