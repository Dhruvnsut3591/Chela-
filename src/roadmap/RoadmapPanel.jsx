import { useEffect, useRef, useState } from 'react'
import { useToday } from '../data/day.js'
import { Icon } from '../ui/Icon.jsx'
import { Sheet } from '../ui/Sheet.jsx'
import { DayTask } from './DayTask.jsx'
import { letterFor, logoFor, LOGOS } from './logos.js'
import { anyName } from './name.js'
import { DAYS, doneCount, todayIndex } from './plan.js'
import { PromptForm } from './PromptForm.jsx'
import { LogoArt } from './RoadmapLogo.jsx'
import { setDone, setLogo, setPrompt } from './save.js'

// What you see after a tap on a roadmap's logo: today's task, your prompt, and two ways to go on.
export function RoadmapPanel({ plan, onOpen, onDone, onClose, onReady }) {
  const today = useToday()
  const [part, setPart] = useState('') // '', logo or prompt
  const index = todayIndex(plan, today)
  const day = plan.days[index]
  const todo = day && !day.doneOn

  function finish() {
    setDone(plan.id, index, today)
    onDone()
  }

  return (
    <Sheet title={plan.goal} untitled={part === 'prompt'} clear onClose={onClose} onReady={onReady}>
      {part === 'prompt' ? (
        <PromptChanger plan={plan} onDone={() => setPart('')} />
      ) : part === 'logo' ? (
        <>
          <LogoPicker plan={plan} />
          <button className="big plain" onClick={() => setPart('')}>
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
          <button className="prompt-line" onClick={() => setPart('prompt')}>
            <span>{plan.prompt || 'Add a prompt for this course'}</span>
            {plan.items?.length > 0 && <b>{plan.items.length} added</b>}
            <Icon name="edit" size={20} />
          </button>
          <div className="pair">
            <button className="big plain" onClick={() => setPart('logo')}>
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

// The same prompt box as for a new roadmap, with what you wrote before.
function PromptChanger({ plan, onDone }) {
  const [prompt, change] = useState(plan.prompt || '')
  const [items, changeItems] = useState(plan.items || [])
  const [name, setName] = useState(plan.goal)
  const box = useRef(null)
  useEffect(() => {
    box.current.focus()
    box.current.setSelectionRange(prompt.length, prompt.length)
  }, [])
  return (
    <PromptForm
      prompt={prompt}
      onPrompt={change}
      items={items}
      onItems={changeItems}
      name={name}
      onName={setName}
      boxRef={box}
      button="Save"
      onSend={() => {
        setPrompt(plan.id, name.trim() || anyName(prompt) || plan.goal, prompt, items)
        onDone()
      }}
    />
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
