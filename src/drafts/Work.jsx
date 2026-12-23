import { useState } from 'react'
import { SentItems } from '../add/Items.jsx'
import { skillById } from '../ai/skills.js'
import { Answer } from '../chat/Turn.jsx'
import { takeOut } from '../chat/send.js'
import { useStore } from '../data/store.js'
import { goTo } from '../ui/route.js'
import { say } from '../ui/say.js'
import { Sheet } from '../ui/Sheet.jsx'
import { Tilt } from '../ui/Tilt.jsx'
import { Part, when } from './Part.jsx'

const PAGE = 24

// Everything made with a skill, shown as small pages you can open.
export function Work() {
  const works = useStore((s) => s.works)
  const chats = useStore((s) => s.chats)
  const [most, setMost] = useState(PAGE)
  const [open, setOpen] = useState(null)
  const nameOf = (work) => skillById(work.skill)?.name || work.agent

  return (
    <Part
      title="Past work"
      about={`${works.length} ${works.length === 1 ? 'piece' : 'pieces'} made with your skills`}
      className="works"
    >
      {works.length === 0 ? (
        <div className="nothing">
          <h2>Nothing here yet</h2>
          <p>Tap an agent, then one of its options. What you make there is kept here by itself.</p>
          <button className="big main" onClick={() => goTo('home')}>
            Pick an agent
          </button>
        </div>
      ) : (
        <ul>
          {works.slice(0, most).map((work) => (
            <li key={work.id}>
              <Tilt as="button" className="page-card" most={26} onClick={() => setOpen(work)}>
                <span className="paper" aria-hidden="true">
                  <span className="mini">
                    <strong>{work.ask}</strong>
                    <Answer answer={work.answer} />
                  </span>
                </span>
                <b>{nameOf(work)}</b>
                <small>
                  {when(work.at)}
                  {work.answer.sample && ', sample'}
                </small>
              </Tilt>
            </li>
          ))}
        </ul>
      )}
      {works.length > most && (
        <button className="big plain more" onClick={() => setMost(most + PAGE)}>
          Show older work
        </button>
      )}
      {open && (
        <Sheet title={nameOf(open)} onClose={() => setOpen(null)}>
          <p className="note">
            You asked: {open.ask}
            {open.answer.sample && ' (sample answer)'}
          </p>
          {open.items?.length > 0 && <SentItems items={open.items} />}
          <div className="answer">
            <Answer answer={open.answer} />
          </div>
          <div className="pair">
            <button
              className="big plain"
              onClick={() => {
                setOpen(null)
                say('Work deleted.', { label: 'Undo', run: takeOut('works', open.id) })
              }}
            >
              Delete
            </button>
            {chats.some((c) => c.id === open.chatId) ? (
              <button className="big main" onClick={() => goTo(`chat-${open.chatId}`)}>
                Open chat
              </button>
            ) : (
              <button className="big main" onClick={() => setOpen(null)}>
                Close
              </button>
            )}
          </div>
        </Sheet>
      )}
    </Part>
  )
}
