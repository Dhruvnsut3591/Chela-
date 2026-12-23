import { useEffect, useRef } from 'react'
import { Sheet } from '../ui/Sheet.jsx'
import { MOST_PLANS } from './plan.js'
import { PromptForm } from './PromptForm.jsx'

// Asks for a prompt. While you type, the plus in the orbit already turns into the matching logo.
export function NewRoadmap({ full, prompt, onMake, onClose, onReady, ...rest }) {
  const box = useRef(null)
  useEffect(() => {
    box.current?.focus()
  }, [])

  return (
    <Sheet title="New roadmap" untitled={!full} clear onClose={onClose} onReady={onReady}>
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
        <PromptForm
          {...rest}
          prompt={prompt}
          boxRef={box}
          button="Make roadmap"
          onSend={() => (prompt.trim() ? onMake() : box.current.focus())}
        />
      )}
    </Sheet>
  )
}
