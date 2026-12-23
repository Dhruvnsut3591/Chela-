import { useState } from 'react'
import { useToday } from '../data/day.js'
import { Sheet } from '../ui/Sheet.jsx'
import { DayTask } from './DayTask.jsx'
import { letterFor, logoFor, LOGOS } from './logos.js'
import { DAYS, doneCount, todayIndex } from './plan.js'
import { LogoArt } from './RoadmapLogo.jsx'
import { setDone, setLogo } from './save.js'

// What you see after a tap on a roadmap's logo: today's task, and two ways to go on.
export function RoadmapPanel({ plan, onOpen, onDone, onClose, onReady }) {
  const today = useToday()
  const [picking, setPicking] = useState(false)
  const index = todayIndex(plan, today)
  const day = plan.days[index]
  const todo = day && !day.doneOn

  function finish() {
    setDone(plan.id, index, today)
    onDone()
  }

  return (
    <Sheet title={plan.goal} clear onClose={onClose} onReady={onReady}>
      {picking ? (
        <>
          <LogoPicker plan={plan} />
          <button className="big plain" onClick={() => setPicking(false)}>
            Keep this logo
          </button>
        </>
      ) : (
        <div className="plan-panel">
          <p className="count">
            {doneCount(plan)} of {DAYS} days done <span className="tag">Sample</span>
          </p>
          {day ? (
            <h3>
              Day {index + 1}: {day.title}
              {!todo && ', done'}
            </h3>
          ) : (
            <h3>All {DAYS} days are done. Well done!</h3>
          )}
          {todo && <DayTask today={today} onDone={finish} />}
          <div className="pair">
            <button className="big plain" onClick={() => setPicking(true)}>
              Change logo
            </button>
            <button className={`big ${todo ? 'plain' : 'main'}`} onClick={onOpen}>
              Open roadmap
            </button>
          </div>
        </div>
      )}
    </Sheet>
  )
}

function LogoPicker({ plan }) {
  const now = logoFor(plan)
  const letter = letterFor(plan.goal) // a star when there is no letter
  return (
    <div className="logos" role="group" aria-label="Logos">
      {[letter, ...LOGOS.filter((logo) => logo.id !== 'star')].map((logo) => (
        <button
          key={logo.id}
          aria-label={logo.name}
          aria-pressed={logo.id === now.id}
          onClick={() => setLogo(plan.id, logo.id)}
        >
          <LogoArt logo={logo} />
        </button>
      ))}
    </div>
  )
}
