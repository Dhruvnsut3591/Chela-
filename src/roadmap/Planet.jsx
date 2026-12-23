import { useEffect, useRef } from 'react'
import { onColours, readColours } from '../art/colours.js'
import { drawPlanet } from '../art/planet.js'
import { calm } from '../motion/calm.js'

// Only the planet you are on turns, and only while you can see it.
export function Planet({ kind, live, reached }) {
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
      dropCalm()
      dropColours()
      document.removeEventListener('visibilitychange', wake)
    }
  }, [kind, live, reached])
  return <canvas ref={canvas} aria-hidden="true" />
}
