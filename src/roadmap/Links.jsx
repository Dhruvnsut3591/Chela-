import { useState } from 'react'
import { Form } from '../ui/Form.jsx'
import { Sheet } from '../ui/Sheet.jsx'
import { cleanLink } from './plan.js'
import { setLinks } from './save.js'

// Our own small logos: a written page and a video frame.
const LOGOS = {
  blog: 'M5 3h10l4 4v14H5zM8.500 9h4M8.500 13h7M8.500 17h7',
  video: 'M3 5h18v14H3zM10 9l5 3-5 3z',
}
const NAMES = { blog: 'Blog', video: 'Video' }

const Logo = ({ kind }) => (
  <span className="logo3 square" aria-hidden="true">
    <b>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ transform: `translateZ(${i * 1.8}px)` }}>
          <path d={LOGOS[kind]} />
        </svg>
      ))}
    </b>
  </span>
)

// With a link: opens it. Without one: asks you to add it, because Chela never makes up links.
export function LinkLogo({ kind, link, onAdd }) {
  const name = NAMES[kind]
  if (!link)
    return (
      <button className="link-logo empty" aria-label={`Add ${kind} link`} onClick={onAdd}>
        <Logo kind={kind} />
        <span>+ {name}</span>
      </button>
    )
  return (
    <a
      className="link-logo"
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${kind}`}
    >
      <Logo kind={kind} />
      <span>{name}</span>
    </a>
  )
}

export function LinkSheet({ planId, index, day, onClose }) {
  const [text, setText] = useState({ blog: day.blog, video: day.video })
  const [wrong, setWrong] = useState([])

  function save() {
    const links = { blog: cleanLink(text.blog), video: cleanLink(text.video) }
    const bad = Object.keys(links).filter((kind) => links[kind] === null)
    setWrong(bad)
    if (bad.length) return
    setLinks(planId, index, links)
    onClose()
  }

  return (
    <Sheet title={`Links for day ${index + 1}`} onClose={onClose}>
      <Form className="links-form" onSend={save}>
        {Object.keys(NAMES).map((kind) => (
          <label key={kind}>
            {NAMES[kind]} link
            <input
              type="url"
              inputMode="url"
              value={text[kind]}
              onChange={(e) => setText({ ...text, [kind]: e.target.value })}
              placeholder="Paste the link here"
              autoComplete="off"
              aria-invalid={wrong.includes(kind)}
            />
            {wrong.includes(kind) && (
              <span role="alert">
                This does not look like a web link. It should look like example.com/page.
              </span>
            )}
          </label>
        ))}
        <p className="note">Paste links you have checked. To remove one, empty its box.</p>
        <button className="big main wide" onClick={save}>
          Save links
        </button>
      </Form>
    </Sheet>
  )
}
