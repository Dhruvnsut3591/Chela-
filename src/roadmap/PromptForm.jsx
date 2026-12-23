import { isSaving } from '../add/items.js'
import { PromptBox } from '../add/PromptBox.jsx'
import { Icon } from '../ui/Icon.jsx'
import { LONGEST } from './name.js'

// A whole prompt for a roadmap, with the name of the roadmap on top.
export function PromptForm({ prompt, onPrompt, items, onItems, name, onName, button, onSend, boxRef }) {
  return (
    <div className="prompt-form">
      <label className="plan-name">
        <input
          value={name}
          onChange={(e) => onName(e.target.value)}
          placeholder="New roadmap"
          aria-label="Name of this roadmap"
          autoComplete="off"
          maxLength={LONGEST}
          enterKeyHint="done"
          onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
        />
        <Icon name="edit" size={20} />
      </label>
      <PromptBox
        ref={boxRef}
        text={prompt}
        onText={onPrompt}
        items={items}
        onItems={onItems}
        placeholder="Describe your course. What do you want to learn? What do you know already? How much time do you have?"
        aria-label="Your prompt for this roadmap"
        maxLength={4000}
      />
      <p className="note">
        Chela keeps this prompt and what you add. The days are samples until the real AI is connected.
      </p>
      <button className="big main" disabled={isSaving(items)} onClick={onSend}>
        {button}
      </button>
    </div>
  )
}
