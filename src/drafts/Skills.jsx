import { useRef, useState } from 'react'
import { NAMES } from '../art/agents.js'
import { Logo3 } from '../art/Logo3.jsx'
import { SKILLS, skillText } from '../ai/skills.js'
import { openChat } from '../chat/send.js'
import { useStore } from '../data/store.js'
import { goTo } from '../ui/route.js'
import { Tilt } from '../ui/Tilt.jsx'
import { Part } from './Part.jsx'
import { SkillEditor } from './SkillEditor.jsx'

let lastAgent = 'Research' // the row you looked at last

// One big card at a time. Swipe sideways for the next skill of the same agent.
export function Skills() {
  const [agent, pickAgent] = useState(lastAgent)
  const edits = useStore((s) => s.skillEdits)
  const [open, setOpen] = useState(null) // the card that is turned over
  const row = useRef(null)
  const list = SKILLS.filter((s) => s.agent === agent)

  function choose(name) {
    pickAgent((lastAgent = name))
    setOpen(null)
    row.current.scrollTo({ left: 0, behavior: 'instant' })
  }

  return (
    <Part title="Skills" about="The words your agents follow" className="skills">
      <div className="agents-row" role="group" aria-label="Agent">
        {NAMES.map((name) => (
          <button key={name} aria-pressed={name === agent} onClick={() => choose(name)}>
            <Logo3 agent={name} />
            {name}
          </button>
        ))}
      </div>
      <div className="deck" ref={row} key={agent}>
        {list.map((skill, i) => {
          const turned = open === skill.id
          const words = skillText(skill.id, edits)
          return (
            <div className="slot" key={skill.id}>
              <Tilt className={`skill-card${turned ? ' turned' : ''}`} most={turned ? 0 : 12}>
                <article className="face front" inert={turned}>
                  <div className="top">
                    <span>
                      {i + 1} of {list.length}
                    </span>
                    {edits[skill.id] && <span className="tag">Your words</span>}
                  </div>
                  <h2>{skill.name}</h2>
                  <p>{skill.about}</p>
                  <ul>
                    {words.split('\n').map((line, n) => (
                      <li key={n}>{line}</li>
                    ))}
                  </ul>
                  <div className="pair">
                    <button className="big plain" onClick={() => setOpen(skill.id)}>
                      Edit
                    </button>
                    <button
                      className="big main"
                      onClick={() => goTo(`chat-${openChat(skill.agent, skill.id)}`)}
                    >
                      Use it
                    </button>
                  </div>
                </article>
                <article className="face back" inert={!turned}>
                  <h2>{skill.name}</h2>
                  {turned && <SkillEditor id={skill.id} edits={edits} onDone={() => setOpen(null)} />}
                </article>
              </Tilt>
            </div>
          )
        })}
      </div>
    </Part>
  )
}
