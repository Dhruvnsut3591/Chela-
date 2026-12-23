import { useEffect, useRef } from 'react'
import { SentItems } from '../add/Items.jsx'
import { Logo3 } from '../art/Logo3.jsx'
import { skillById } from '../ai/skills.js'
import { calm } from '../motion/calm.js'
import { retry } from './send.js'

// The strip that shows helpers passing work along. A small capsule travels from one to the next.
function Strip({ steps, done }) {
  const strip = useRef(null)
  useEffect(() => {
    if (done || calm.on) return
    const moves = [...strip.current.querySelectorAll('u')].map((u, i) =>
      u.animate(
        [{ transform: 'translateX(-14px)' }, { transform: `translateX(${u.parentNode.clientWidth}px)` }],
        {
          duration: 520,
          delay: i * 600 + 100,
          easing: 'ease-in-out',
        },
      ),
    )
    return () => moves.forEach((m) => m.cancel())
  }, [done])
  return (
    <div className={`strip${done ? ' done' : ''}`} ref={strip}>
      {steps.map((step, i) => (
        <span key={step} className="step">
          {i > 0 && (
            <i>
              <u />
            </i>
          )}
          <b style={{ '--i': i }}>{step}</b>
        </span>
      ))}
    </div>
  )
}

export function Answer({ answer }) {
  return (
    <>
      <p>{answer.text}</p>
      {answer.rows && (
        <dl>
          {answer.rows.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
      {answer.after && <p>{answer.after}</p>}
    </>
  )
}

// One question and its answer. A fresh one rises in once, then stays still.
export function Turn({ chat, turn, fresh }) {
  const { ask, items, steps, status, answer } = turn
  const { agent } = chat
  const rise = fresh ? ' rise' : ''
  return (
    <>
      {items?.length > 0 && <SentItems items={items} />}
      {ask && <p className={`mine${rise}`}>{ask}</p>}
      <div className={`answer${rise}`} key={status === 'done' ? 'done' : 'wait'}>
        {status === 'done' && (
          <div className="by">
            <span>
              {chat.skill ? skillById(chat.skill)?.name : agent}, {answer.model || 'no model connected'}
            </span>
            {answer.sample && <span className="tag">Sample</span>}
          </div>
        )}
        {steps && status !== 'failed' && <Strip steps={steps} done={status === 'done'} />}
        {status === 'thinking' && (
          <div className="thinking">
            <Logo3 agent={agent} />
            Thinking...
          </div>
        )}
        {status === 'done' && <Answer answer={answer} />}
        {status === 'failed' && (
          <>
            <p>This answer did not arrive.</p>
            <button className="pill" onClick={() => retry(chat.id, turn)}>
              Try again
            </button>
          </>
        )}
      </div>
    </>
  )
}
