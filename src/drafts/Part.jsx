import { useLayoutEffect, useRef } from 'react'
import { fade } from '../motion/fly.js'
import { Icon } from '../ui/Icon.jsx'
import { Nav } from '../ui/Nav.jsx'
import { goBack } from '../ui/route.js'

// The frame around each part of Drafts.
export function Part({ title, about, className = '', children }) {
  const screen = useRef(null)
  useLayoutEffect(() => void fade(screen.current), [])
  return (
    <section className={`screen part ${className}`} ref={screen}>
      <header>
        <button className="round" aria-label="Back" onClick={() => goBack('drafts')}>
          <Icon name="back" size={26} />
        </button>
        <div>
          <h1>{title}</h1>
          <p>{about}</p>
        </div>
      </header>
      {children}
      <div className="dock">
        <Nav />
      </div>
    </section>
  )
}

const DAY = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' })
const TIME = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' })
// "10:42 AM" for today, "23 Dec" for older things.
export const when = (at) =>
  new Date(at).toDateString() === new Date().toDateString() ? TIME.format(at) : DAY.format(at)
