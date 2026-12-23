import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { setDraft, setState, useStore } from '../data/store.js'
import { flyBack } from '../motion/fly.js'
import { send } from '../chat/send.js'
import { SettingsSheet } from '../settings/SettingsSheet.jsx'
import { Icon } from '../ui/Icon.jsx'
import { Nav } from '../ui/Nav.jsx'
import { goTo, left } from '../ui/route.js'
import { say } from '../ui/say.js'
import { createScene } from './scene.js'
import { TodayPanel } from './TodayPanel.jsx'

let opened = false // the opening plays once each time the app starts
let hinted = false

const greeting = (hour) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening')

export function Home({ hidden }) {
  const hero = useRef(null)
  const scene = useRef(null)
  const screen = useRef(null)
  const [opening, setOpening] = useState(false)
  const [settings, setSettings] = useState(false)
  const ask = useStore((s) => s.drafts.home) || ''

  // What each small dot in the orbit does.
  function onTool(agent, tool) {
    if (agent === 'Study') {
      if (tool === 'Revision plan') setDraft('Study', 'Make a revision plan')
      setState({ studyTool: tool === 'Revision plan' ? null : tool })
      return goTo('study')
    }
    if (tool === 'Roadmap') return goTo('roadmap')
    if (tool === 'Today') return scene.current.go('face')
    if (tool === 'Ask anything') return goTo('assistant')
    if (tool === 'Pick an agent') return scene.current.go('agents')
    if (tool === 'My skills') return goTo('skills')
    say(`${agent} comes in the next part of the app.`)
  }

  useEffect(() => {
    scene.current = createScene(hero.current, {
      onTool,
      onSkip: () => setOpening(false),
      onHint() {
        if (!hinted) say('Drag the orbit to spin the logos.')
        hinted = true
      },
    })
    if (!opened && !hidden) {
      scene.current.open()
      setOpening(true)
    }
    // React checks twice while developing, so mark it as opened a moment later.
    const timer = setTimeout(() => (opened = true))
    return () => {
      clearTimeout(timer)
      scene.current.destroy()
    }
  }, [])

  useLayoutEffect(() => {
    if (hidden || !['study', 'assistant'].includes(left.screen)) return
    const middle = hero.current.querySelector('[data-fly]')
    flyBack(left.logo, left.rect, middle?.getBoundingClientRect())
    left.screen = null
  }, [hidden])

  function submit(e) {
    e.preventDefault()
    if (!ask.trim()) return screen.current.querySelector('.ask input').focus()
    document.activeElement?.blur()
    send('Assistant', ask)
    setDraft('home', '')
    goTo('assistant')
  }

  return (
    <section className={`screen home${opening ? ' opening' : ''}`} hidden={hidden} ref={screen}>
      <header>
        <h1>{greeting(new Date().getHours())}, Dhruv</h1>
        <button className="round" aria-label="Settings" onClick={() => setSettings(true)}>
          <Icon name="settings" size={26} />
        </button>
      </header>
      <section className="hero" ref={hero} aria-label="Chela and your agents" />
      <TodayPanel onFinish={() => scene.current.celebrate()} onUndo={() => scene.current.calmDown()} />
      <div className="dock">
        <form className="ask" onSubmit={submit}>
          <input
            value={ask}
            onChange={(e) => setDraft('home', e.target.value)}
            placeholder="Ask anything"
            aria-label="Ask anything"
            autoComplete="off"
            enterKeyHint="send"
          />
          <button className="round" aria-label="Ask">
            <Icon name="right" />
          </button>
        </form>
        <Nav />
      </div>
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </section>
  )
}
