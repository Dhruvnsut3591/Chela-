import { useRef, useState } from 'react'
import { cleanLink } from '../roadmap/plan.js'
import { GrowBox } from '../ui/GrowBox.jsx'
import { Icon } from '../ui/Icon.jsx'
import { AddedItems } from './Items.jsx'
import { addFiles, isSaving, linkItem, MOST_ITEMS } from './items.js'

// Every place where you write a prompt: your words, a plus to add things, and Send when onSend is given.
// onItems gets a function that turns the old list of added things into the new one.
export function PromptBox({ ref, text, onText, items, onItems, onSend, ...rest }) {
  const [menu, setMenu] = useState('') // '', open or link
  const [problem, setProblem] = useState('')
  const plus = useRef(null)

  function show(what) {
    setProblem('')
    setMenu(what)
  }

  async function add(e) {
    const files = [...e.target.files]
    e.target.value = '' // so the same file can be chosen again
    show('')
    setProblem(await addFiles(files, MOST_ITEMS - items.length, onItems))
  }

  function openMenu() {
    if (menu) return show('')
    show(items.length < MOST_ITEMS ? 'open' : '')
    if (items.length >= MOST_ITEMS) setProblem(`One prompt can hold ${MOST_ITEMS} things.`)
  }

  return (
    <div className={`compose${onSend ? '' : ' long'}`}>
      {items.length > 0 && (
        <AddedItems items={items} onRemove={(id) => onItems((list) => list.filter((i) => i.id !== id))} />
      )}
      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}
      {menu === 'open' && (
        <div className="add-menu" role="group" aria-label="Add">
          <label>
            <Icon name="photo" />
            Photo or video
            <input type="file" accept="image/*,video/*" multiple onChange={add} />
          </label>
          <label>
            <Icon name="file" />
            Document
            <input type="file" multiple onChange={add} />
          </label>
          <button onClick={() => show('link')}>
            <Icon name="link" />
            Link
          </button>
        </div>
      )}
      {menu === 'link' && (
        <LinkBox
          onProblem={setProblem}
          onAdd={(url) => {
            onItems((list) => [...list, linkItem(url)])
            show('')
            plus.current.focus()
          }}
        />
      )}
      <GrowBox ref={ref} value={text} onChange={(e) => onText(e.target.value)} {...rest} />
      <button
        ref={plus}
        className="round plus"
        aria-label={menu ? 'Close the add menu' : 'Add a photo, video, document or link'}
        aria-expanded={Boolean(menu)}
        onClick={openMenu}
      >
        <Icon name="plus" size={26} />
      </button>
      {onSend && (
        <button className="send" aria-label="Send" disabled={isSaving(items)} onClick={onSend}>
          <Icon name="up" />
        </button>
      )}
    </div>
  )
}

function LinkBox({ onAdd, onProblem }) {
  const [text, setText] = useState('')
  function add() {
    const url = cleanLink(text)
    if (url) onAdd(url)
    else if (url === null)
      onProblem('This does not look like a web link. It should look like example.com/page.')
  }
  return (
    <div className="add-link">
      <input
        autoFocus
        type="url"
        inputMode="url"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          add()
        }}
        placeholder="Paste the link here"
        aria-label="Link to add"
        autoComplete="off"
        enterKeyHint="done"
      />
      <button className="pill" onClick={add}>
        Add
      </button>
    </div>
  )
}
