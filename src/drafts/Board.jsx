import { useEffect, useRef } from 'react'
import { fade } from '../motion/fly.js'
import { Nav } from '../ui/Nav.jsx'
import { goTo } from '../ui/route.js'
import { getBoard } from './board.js'

// In the same order as the pieces in board.js.
const PARTS = [
  ['skills', 'Skills'],
  ['chats', 'Chat history'],
  ['work', 'Past work'],
]

export function Board() {
  const screen = useRef(null)
  const host = useRef(null)
  const labels = useRef([])
  useEffect(() => {
    fade(screen.current)
    return getBoard().mount(host.current, labels.current, (i) => goTo(`drafts-${PARTS[i][0]}`))
  }, [])
  return (
    <section className="screen board" ref={screen}>
      <header>
        <div>
          <h1>Drafts</h1>
          <p>Tap a piece and the beagle hops there</p>
        </div>
      </header>
      <div className="stage-box" ref={host}>
        {PARTS.map(([id, name], i) => (
          <button key={id} ref={(el) => void (labels.current[i] = el)} onClick={() => getBoard().visit(i)}>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="dock">
        <Nav />
      </div>
    </section>
  )
}
