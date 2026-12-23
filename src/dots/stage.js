// A place on the screen where a 3D dot scene lives: the drawing loop, fingers, colours and Calm mode.
// A stage is made once and kept, so coming back to a screen is instant.
import { onColours, readColours } from '../art/colours.js'
import { calm } from '../motion/calm.js'
import { makeHalftone } from './halftone.js'

export const clamp = (x, low, high) => Math.min(high, Math.max(low, x))
// Moves a number smoothly towards its goal, equally fast on slow and quick phones.
export const ease = (now, goal, dt, speed) => now + (goal - now) * (1 - Math.exp(-dt * speed))

let rough = 1 // grows on a slow phone: bigger dots, and fewer of them

// draw({ now, dt, w, h, colours, held }) gives back { cell, values, busy, sheet, roughest }.
// onDrag({ dx, dy, x, w, vx, vy }), onDrop(speeds) and onTap({ x, y, w, h }) are in pixels.
export function makeStage(scene, { draw, onHold, onDrag, onDrop, onTap }) {
  const canvas = document.createElement('canvas')
  canvas.className = 'stage'
  canvas.setAttribute('aria-hidden', 'true')
  const art = makeHalftone(canvas, scene)
  const sight = new IntersectionObserver((e) => {
    seen = e.at(-1).isIntersecting
    wake()
  })
  const sizes = new ResizeObserver(() => wake())
  let host = null
  let seen = true
  let colours = null
  let finger = null
  let tapped = null
  let raf = 0
  let last = 0
  let show = 0
  let frames = 0
  let slow = 0

  function measure(ms) {
    if (ms > 200) return
    frames++
    if (ms > 24) slow++
    if (frames < 60) return
    if (slow > 25 && rough < 1.6) rough *= 1.25
    frames = slow = 0
  }

  function frame(now) {
    raf = 0
    if (!host || !seen || document.hidden) return
    const ms = now - last
    last = now
    measure(ms)
    const [w, h] = [host.clientWidth, host.clientHeight]
    if (!w || !h) return
    const dt = clamp(ms / 1000, 0, 0.05)
    const {
      cell,
      values,
      busy,
      sheet,
      roughest = 2,
    } = draw({ now, dt, w, h, colours, held: Boolean(finger) })
    let drawn = true
    if (art) {
      show = calm.on ? 1 : Math.min(1, show + dt * 5)
      values.uNight = colours.dark ? 1 : 0
      drawn = art.draw({ w, h, cell: cell * Math.min(rough, roughest), ...colours, show, values, sheet })
      if (!drawn) show = 0
    }
    if (!calm.on || busy || (!drawn && art.waiting)) raf = requestAnimationFrame(frame)
  }

  function wake() {
    if (!host || raf) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  const place = (e) => {
    const box = canvas.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top, w: box.width, h: box.height }
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    tapped = null
    finger = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, vx: 0, vy: 0 }
    onHold?.()
    wake()
  }
  canvas.onpointermove = (e) => {
    if (!finger || !e.isPrimary) return
    if (!finger.moved && Math.hypot(e.clientX - finger.x0, e.clientY - finger.y0) < 8) return
    const [dx, dy] = [e.clientX - finger.x, e.clientY - finger.y]
    const gap = Math.max(8, e.timeStamp - finger.t) / 1000
    Object.assign(finger, {
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      moved: true,
      vx: dx / gap,
      vy: dy / gap,
    })
    onDrag({ dx, dy, x: e.clientX - finger.x0, w: canvas.clientWidth })
    wake()
  }
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    const f = finger
    if (!f || !e.isPrimary) return
    finger = null
    if (f.moved) {
      const stopped = e.timeStamp - f.t > 90
      onDrop({ vx: stopped ? 0 : f.vx, vy: stopped ? 0 : f.vy })
    } else if (e.type === 'pointerup') tapped = place(e)
    wake()
  }
  // Only when the tap is completely over, so the rest of it cannot touch what it opens.
  canvas.onclick = () => {
    if (tapped) onTap(tapped)
    tapped = null
  }

  return {
    canvas,
    flat: !art, // this phone cannot draw 3D
    wake,
    mount(place) {
      host = place
      host.prepend(canvas)
      colours = readColours()
      finger = null
      show = 0
      const drops = [
        onColours(() => {
          colours = readColours()
          wake()
        }),
        calm.onChange(wake),
      ]
      document.addEventListener('visibilitychange', wake)
      sight.observe(host)
      sizes.observe(host)
      wake()
      return () => {
        host = null
        cancelAnimationFrame(raf)
        raf = 0
        canvas.remove()
        sight.disconnect()
        sizes.disconnect()
        document.removeEventListener('visibilitychange', wake)
        drops.forEach((drop) => drop())
      }
    },
  }
}
