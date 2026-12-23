import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Logo3 } from '../art/Logo3.jsx'
import { GENERAL } from '../ai/samples.js'
import { skillById } from '../ai/skills.js'
import { getState, takeAdded, useStore } from '../data/store.js'
import { SkillEditor } from '../drafts/SkillEditor.jsx'
import { fade, flyIn } from '../motion/fly.js'
import { Icon } from '../ui/Icon.jsx'
import { goBack, goTo, left } from '../ui/route.js'
import { say } from '../ui/say.js'
import { Sheet } from '../ui/Sheet.jsx'
import { openChat, send } from './send.js'
import { StudySheet, STUDY_TOOLS, toolsFor } from './StudySheet.jsx'
import { Turn } from './Turn.jsx'
import { TypeBox } from './TypeBox.jsx'

// The braces matter: scrollTo gives back a value that React would mistake for a clean-up step.
const toEnd = () => {
  scrollTo(0, document.documentElement.scrollHeight)
}

export function Chat({ id }) {
  const chat = useStore((s) => s.chats.find((c) => c.id === id))
  useEffect(() => {
    if (chat) return
    say('That chat is not here any more.')
    location.replace('#home')
  }, [chat])
  return chat ? <Talk chat={chat} /> : null
}

// The calmest screen: plain background, big text, and the words never move while you read.
function Talk({ chat }) {
  const { id, agent, turns } = chat
  const skill = skillById(chat.skill)
  const study = useStore((s) => s.study)
  const [panel, setPanel] = useState(null) // 'skill', or the name of a Study panel
  const [old] = useState(() => new Set(turns.map((t) => t.id))) // these were here before: no motion
  const screen = useRef(null)

  useLayoutEffect(() => {
    fade(screen.current)
    if (left.screen === 'home' || left.screen === 'agent')
      flyIn(screen.current.querySelector('[data-fly]'), left.rect)
    left.screen = null
  }, [])

  // Stay at the newest message, also when the keyboard opens.
  const last = turns.at(-1)
  useLayoutEffect(toEnd, [turns.length, last?.status])
  useEffect(() => {
    const follow = () => document.activeElement?.matches('.chat textarea') && toEnd()
    addEventListener('resize', follow)
    return () => removeEventListener('resize', follow)
  }, [])

  const units = study.units.split('\n').filter((u) => u.trim()).length
  const about = skill
    ? `Skill: ${skill.name}`
    : agent === 'Study'
      ? `${study.subject.trim() || 'Your subject'}, ${units ? `${units} unit${units > 1 ? 's' : ''}` : 'Unit 1'}`
      : 'General chat'
  const examples = (skill || GENERAL[agent]).examples
  const tools = agent === 'Study' ? toolsFor(chat.skill) : []

  return (
    <section className="screen chat" ref={screen}>
      <header>
        <button className="round" aria-label="Back" onClick={() => goBack(`agent-${agent.toLowerCase()}`)}>
          <Icon name="back" size={26} />
        </button>
        <Logo3 agent={agent} fly />
        <div className="who">
          <h1>{agent}</h1>
          <p>{about}</p>
        </div>
        {turns.length > 0 && (
          <button className="pill" onClick={() => goTo(`chat-${openChat(agent, chat.skill)}`)}>
            New
          </button>
        )}
      </header>

      {(skill || tools.length > 0) && (
        <div className="kit" style={{ '--n': tools.length + (skill ? 1 : 0) }}>
          {tools.map((tool) => (
            <button key={tool} className="pill" onClick={() => setPanel(tool)}>
              {STUDY_TOOLS[tool].short}
            </button>
          ))}
          {skill && (
            <button className="pill" onClick={() => setPanel('skill')}>
              See skill
            </button>
          )}
        </div>
      )}

      <div className="log" aria-live="polite">
        {turns.length === 0 && (
          <div className="empty">
            <h2>{skill ? skill.name : GENERAL[agent].ask}</h2>
            <p>
              {skill
                ? `${skill.about}. Type below, or tap one of these.`
                : 'Ask me anything, or tap one of these.'}
            </p>
          </div>
        )}
        {turns.map((turn) => (
          <Turn key={turn.id} chat={chat} turn={turn} fresh={!old.has(turn.id)} />
        ))}
        {turns.length < 2 && last?.status !== 'thinking' && (
          <div className="examples">
            {examples
              .filter((text) => text !== last?.ask)
              .map((text) => (
                <button key={text} onClick={() => send(id, text, takeAdded(`chat-${id}`))}>
                  {text}
                </button>
              ))}
          </div>
        )}
      </div>

      <TypeBox name={`chat-${id}`} hint={`Ask ${agent}`} onSend={(text, items) => send(id, text, items)} />

      {panel === 'skill' && (
        <Sheet title={skill.name} onClose={() => setPanel(null)}>
          <p>This chat follows these words. Change them, and the next answers follow the new ones.</p>
          <SkillEditor id={skill.id} edits={getState().skillEdits} onDone={() => setPanel(null)} />
        </Sheet>
      )}
      {panel && panel !== 'skill' && <StudySheet tool={panel} onClose={() => setPanel(null)} />}
    </section>
  )
}
