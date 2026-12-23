import { useState } from 'react'
import { editSkill, skillById, skillText } from '../ai/skills.js'
import { setState } from '../data/store.js'
import { say } from '../ui/say.js'

// Read and change the words a skill follows. Your words are kept apart, so the first version is never lost.
export function SkillEditor({ id, edits, onDone }) {
  const [text, setText] = useState(() => skillText(id, edits))
  const first = skillById(id).text
  const changed = text.trim() !== skillText(id, edits)

  function save(words, note) {
    setState((s) => ({ skillEdits: editSkill(s.skillEdits, id, words) }))
    if (note) say(note)
    onDone()
  }

  return (
    <form
      className="skill-editor"
      onSubmit={(e) => {
        e.preventDefault()
        save(text, changed ? 'Skill saved.' : '')
      }}
    >
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label={`Words of ${skillById(id).name}`}
        maxLength={2000}
      />
      <div className={text.trim() !== first || changed ? 'pair' : ''}>
        {text.trim() !== first ? (
          <button
            type="button"
            className="big plain"
            onClick={() => save(first, 'The first version is back.')}
          >
            First version
          </button>
        ) : (
          changed && (
            <button type="button" className="big plain" onClick={onDone}>
              Cancel
            </button>
          )
        )}
        <button className="big main wide">{changed ? 'Save' : 'Close'}</button>
      </div>
    </form>
  )
}
