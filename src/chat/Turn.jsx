import { useEffect, useRef } from 'react'
import { Logo3 } from '../art/Logo3.jsx'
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

function Answer({ answer }) {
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

// One question and its answer.
export function Turn({ agent, turn }) {
  const { ask, steps, status, answer } = turn
  return (
    <>
      <p className="mine">{ask}</p>
      <div className="answer">
        {status === 'done' && (
          <div className="by">
            <span>
              {agent}, {answer.model || 'no model connected'}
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
            <button className="pill" onClick={() => retry(agent, turn)}>
              Try again
            </button>
          </>
        )}
      </div>
    </>
  )
}
