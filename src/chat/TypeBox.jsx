import { useRef } from 'react'
import { isSaving } from '../add/items.js'
import { PromptBox } from '../add/PromptBox.jsx'
import { changeAdding, setTyping, useStore } from '../data/store.js'

const NONE = []

// The box you type in. Half-typed words, and what you added, are kept under the name of the screen.
export function TypeBox({ name, hint, onSend }) {
  const text = useStore((s) => s.typing[name]) || ''
  const items = useStore((s) => s.adding[name]) || NONE
  const box = useRef(null)
  function send() {
    if (isSaving(items)) return
    if (!text.trim() && !items.length) return box.current.focus()
    setTyping(name, '')
    changeAdding(name, () => NONE)
    onSend(text, items)
  }
  return (
    <div className="type">
      <PromptBox
        ref={box}
        text={text}
        onText={(value) => setTyping(name, value)}
        items={items}
        onItems={(change) => changeAdding(name, change)}
        onSend={send}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
          e.preventDefault()
          send()
        }}
        placeholder={hint}
        aria-label={hint}
        enterKeyHint="send"
      />
    </div>
  )
}
