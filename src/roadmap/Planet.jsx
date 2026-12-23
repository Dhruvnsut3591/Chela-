import { useEffect, useRef } from 'react'
import { onColours, readColours } from '../art/colours.js'
import { drawPlanet } from '../art/planet.js'
import { calm } from '../motion/calm.js'

// Only the planet you are on turns by itself, and only while you can see it.
// The others turn when you drag the path: they add themselves to spinners.
export function Planet({ kind, live, reached, spinners }) {
  const canvas = useRef(null)
  useEffect(() => {
    const el = canvas.current
    let colours = readColours()
    let turn = kind
    let seen = true
    let last = 0
    let frame = 0
    const draw = () => drawPlanet(el, kind, turn, colours, reached ? 1 : 0.55)
    const step = (now) => {
      frame = 0
      if (!live || calm.on || !seen || document.hidden) return
      if (now - last > 33) {
        turn += Math.min(0.1, (now - last) / 1000) * 0.35
        last = now
        draw()
      }
      frame = requestAnimationFrame(step)
    }
    const wake = () => (frame ||= requestAnimationFrame(step))
    draw()
    wake()
    const sight = new IntersectionObserver((e) => {
      seen = e[0].isIntersecting
      if (seen) wake()
    })
    sight.observe(el)
    const spin = (by) => {
      if (!seen) return
      turn += by
      draw()
    }
    spinners.current.add(spin)
    const dropCalm = calm.onChange(wake)
    const dropColours = onColours(() => {
      colours = readColours()
      draw()
    })
    document.addEventListener('visibilitychange', wake)
    return () => {
      cancelAnimationFrame(frame)
      frame = -1 // so nothing can wake it again
      sight.disconnect()
      spinners.current.delete(spin)
      dropCalm()
      dropColours()
      document.removeEventListener('visibilitychange', wake)
    }
  }, [kind, live, reached])
  return <canvas ref={canvas} aria-hidden="true" />
}
