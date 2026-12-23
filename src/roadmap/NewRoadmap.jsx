import { useEffect, useRef } from 'react'
import { setTyping, useStore } from '../data/store.js'
import { Form } from '../ui/Form.jsx'
import { Sheet } from '../ui/Sheet.jsx'
import { DAYS, MOST_PLANS } from './plan.js'

// Asks for a goal. While you type, the plus in the orbit already turns into the matching logo.
export function NewRoadmap({ full, onMake, onClose, onReady }) {
  const goal = useStore((s) => s.typing.goal) || ''
  const box = useRef(null)
  useEffect(() => {
    box.current?.focus()
  }, [])

  function make() {
    if (goal.trim()) onMake(goal)
    else box.current.focus()
  }

  return (
    <Sheet title="New roadmap" clear onClose={onClose} onReady={onReady}>
      {full ? (
        <>
          <p>
            Your orbit is full with {MOST_PLANS} roadmaps. To add a new one, open an old roadmap and delete it
            first.
          </p>
          <button className="big plain" onClick={onClose}>
            OK
          </button>
        </>
      ) : (
        <Form className="new-goal" onSend={make}>
          <input
            ref={box}
            value={goal}
            onChange={(e) => setTyping('goal', e.target.value)}
            placeholder="Type your goal"
            aria-label={`Your goal for ${DAYS} days`}
            autoComplete="off"
            maxLength={40}
            enterKeyHint="go"
          />
          <button className="big main" onClick={make}>
            Make roadmap
          </button>
        </Form>
      )}
    </Sheet>
  )
}
