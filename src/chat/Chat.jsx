import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Logo3 } from '../art/Logo3.jsx'
import { EXAMPLES } from '../ai/samples.js'
import { getState, setDraft, setState, useStore } from '../data/store.js'
import { fade, flyIn } from '../motion/fly.js'
import { Icon } from '../ui/Icon.jsx'
import { goBack, left } from '../ui/route.js'
import { say } from '../ui/say.js'
import { clearChat, send } from './send.js'
import { StudySheet, STUDY_TOOLS } from './StudySheet.jsx'
import { Turn } from './Turn.jsx'

const NONE = []
// The braces matter: scrollTo gives back a value that React would mistake for a clean-up step.
const toEnd = () => {
  scrollTo(0, document.documentElement.scrollHeight)
}
const WELCOME = {
  Study: ['What are we studying?', 'Ask me anything, or tap one of these.'],
  Assistant: ['How can I help?', 'Ask me anything. I can also point you to the right agent.'],
}

// The calmest screen: plain background, big text, very little movement.
export function Chat({ agent }) {
  const turns = useStore((s) => s.chats[agent]) || NONE
  const draft = useStore((s) => s.drafts[agent]) || ''
  const study = useStore((s) => s.study)
  const [tool, setTool] = useState(() => (agent === 'Study' ? getState().studyTool : null))
  const screen = useRef(null)
  const box = useRef(null)

  useLayoutEffect(() => {
    fade(screen.current)
    if (left.screen === 'home') flyIn(screen.current.querySelector('[data-fly]'), left.rect)
    left.screen = null
    if (getState().studyTool) setState({ studyTool: null })
  }, [])

  // Stay at the newest message, also when the keyboard opens.
  const last = turns.at(-1)
  useLayoutEffect(toEnd, [turns.length, last?.status])
  useEffect(() => {
    const follow = () => document.activeElement === box.current && toEnd()
    addEventListener('resize', follow)
    return () => removeEventListener('resize', follow)
  }, [])

  function submit(e) {
    e?.preventDefault()
    if (!draft.trim()) return box.current.focus()
    send(agent, draft)
    setDraft(agent, '')
  }

  function clear() {
    const undo = clearChat(agent)
    say('Chat cleared.', { label: 'Undo', run: undo })
  }

  const units = study.units.split('\n').filter((u) => u.trim()).length
  const about =
    agent === 'Study'
      ? `${study.subject.trim() || 'Your subject'}, ${units ? `${units} unit${units > 1 ? 's' : ''}` : 'Unit 1'}`
      : 'Finds the right helper'

  return (
    <section className="screen chat" ref={screen}>
      <header>
        <button className="round" aria-label="Back" onClick={goBack}>
          <Icon name="back" size={26} />
        </button>
        <Logo3 agent={agent} fly />
        <div className="who">
          <h1>{agent}</h1>
          <p>{about}</p>
        </div>
        {turns.length > 0 && (
          <button className="pill" onClick={clear}>
            Clear
          </button>
        )}
      </header>

      {agent === 'Study' && (
        <div className="kit">
          {STUDY_TOOLS.map(([name, short]) => (
            <button key={name} className="pill" onClick={() => setTool(name)}>
              {short}
            </button>
          ))}
        </div>
      )}

      <div className="log" aria-live="polite">
        {turns.length === 0 && (
          <div className="empty">
            <h2>{WELCOME[agent][0]}</h2>
            <p>{WELCOME[agent][1]}</p>
          </div>
        )}
        {turns.map((turn) => (
          <Turn key={turn.id} agent={agent} turn={turn} />
        ))}
        {turns.length < 2 && last?.status !== 'thinking' && (
          <div className="examples">
            {EXAMPLES[agent]
              .filter((text) => text !== last?.ask)
              .map((text) => (
                <button key={text} onClick={() => send(agent, text)}>
                  {text}
                </button>
              ))}
          </div>
        )}
      </div>

      <form className="type" onSubmit={submit}>
        <textarea
          ref={box}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(agent, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
          }}
          placeholder={agent === 'Study' ? 'Ask about your subject' : 'Ask anything'}
          aria-label="Message"
          enterKeyHint="send"
        />
        <button className="send" aria-label="Send">
          <Icon name="up" />
        </button>
      </form>

      {tool && <StudySheet tool={tool} onClose={() => setTool(null)} />}
    </section>
  )
}
