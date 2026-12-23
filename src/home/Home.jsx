import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AgentPanel } from '../agents/AgentPanel.jsx'
import { skillFor } from '../ai/skills.js'
import { openChat } from '../chat/send.js'
import { getState } from '../data/store.js'
import { flyBack } from '../motion/fly.js'
import { cheer } from '../roadmap/save.js'
import { SettingsSheet } from '../settings/SettingsSheet.jsx'
import { Icon } from '../ui/Icon.jsx'
import { Nav } from '../ui/Nav.jsx'
import { goBack, goTo, left } from '../ui/route.js'
import { hint } from '../ui/say.js'
import { createScene } from './scene.js'

let opened = false // the opening plays once each time the app starts
let hinted = false

const greeting = (hour) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening')

// Options that open a page. Every other small dot opens a chat with its own skill.
const PAGES = {
  Roadmap: () => goTo('roadmap'),
  Today: () => goTo(getState().plans.length ? `roadmap-${getState().planId}` : 'roadmap'),
  'My skills': () => goTo('drafts-skills'),
  'Ask anything': () => document.querySelector('.agent-panel textarea')?.focus(),
}
function onTool(agent, tool) {
  if (PAGES[tool]) PAGES[tool]()
  else goTo(`chat-${openChat(agent, skillFor(agent, tool).id)}`)
}

// Two screens in one, so the robot and the orbit never have to be built again:
// Home (the robot), and an agent (its options on top, a general chat box below).
export function Home({ hidden, agent }) {
  const hero = useRef(null)
  const scene = useRef(null)
  const [settings, setSettings] = useState(false)

  useEffect(() => {
    scene.current = createScene(hero.current, {
      onAgent: (name) => goTo(`agent-${name.toLowerCase()}`),
      onTool,
      onBack: () => goBack(),
      onHint() {
        if (!hinted) hint('Drag to spin. Tap one to open.')
        hinted = true
      },
    })
    if (!opened && !hidden && !agent) scene.current.open()
    // React checks twice while developing, so mark it as opened a moment later.
    const timer = setTimeout(() => (opened = true))
    return () => {
      clearTimeout(timer)
      scene.current.destroy()
    }
  }, [])

  useEffect(() => {
    if (hidden) return
    scene.current.show(agent)
    // You finished a day on a roadmap: the robot is happy about it, once.
    if (!agent && cheer.due) scene.current.celebrate()
    if (!agent) cheer.due = false
  }, [hidden, agent])

  useLayoutEffect(() => {
    if (hidden) return
    if (left.screen === 'chat' && agent)
      flyBack(left.logo, left.rect, hero.current.querySelector('[data-fly]')?.getBoundingClientRect())
    left.screen = null
  }, [hidden])

  return (
    <section className={`screen home${agent ? ' with-agent' : ''}`} hidden={hidden}>
      {agent ? (
        <header>
          <button className="round" aria-label="Back" onClick={() => goBack()}>
            <Icon name="back" size={26} />
          </button>
          <h1>{agent}</h1>
        </header>
      ) : (
        <header>
          <h1>{greeting(new Date().getHours())}, Dhruv</h1>
          <button className="round" aria-label="Settings" onClick={() => setSettings(true)}>
            <Icon name="settings" size={26} />
          </button>
        </header>
      )}
      <section className="hero" ref={hero} aria-label="Chela and your agents" />
      {agent ? (
        <AgentPanel key={agent} agent={agent} />
      ) : (
        <div className="dock">
          <Nav />
        </div>
      )}
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </section>
  )
}
