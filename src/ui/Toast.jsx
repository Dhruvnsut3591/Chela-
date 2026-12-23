import { useEffect, useState } from 'react'
import { useRoute } from './route.js'
import { onSay } from './say.js'

export function Toast() {
  const [note, setNote] = useState(null)
  const { screen } = useRoute()
  useEffect(() => setNote((now) => (now?.hint ? null : now)), [screen])
  useEffect(() => onSay(setNote), [])
  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => setNote(null), note.action ? 6000 : 3200)
    return () => clearTimeout(timer)
  }, [note])
  return (
    <div className={`toast${note?.hint ? ' top' : ''}`} role="status">
      {note && (
        <div key={note.key}>
          <span>{note.text}</span>
          {note.action && (
            <button
              onClick={() => {
                note.action.run()
                setNote(null)
              }}
            >
              {note.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
