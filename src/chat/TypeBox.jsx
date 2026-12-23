import { useRef } from 'react'
import { setTyping, useStore } from '../data/store.js'
import { GrowBox } from '../ui/GrowBox.jsx'
import { Icon } from '../ui/Icon.jsx'

// The box you type in. Half-typed words are kept under the name of the screen.
export function TypeBox({ name, hint, onSend }) {
  const text = useStore((s) => s.typing[name]) || ''
  const box = useRef(null)
  function send() {
    if (!text.trim()) return box.current.focus()
    setTyping(name, '')
    onSend(text)
  }
  return (
    <div className="type">
      <GrowBox
        ref={box}
        value={text}
        onChange={(e) => setTyping(name, e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
          e.preventDefault()
          send()
        }}
        placeholder={hint}
        aria-label={hint}
        enterKeyHint="send"
      />
      <button className="send" aria-label="Send" onClick={send}>
        <Icon name="up" />
      </button>
    </div>
  )
}
