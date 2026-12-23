// The Roadmaps page: one big dotted shape for each roadmap. Swipe, and one shape melts into the next.
import { camera } from '../dots/shapes.js'
import { clamp, ease, makeStage } from '../dots/stage.js'
import { calm } from '../motion/calm.js'
import { PLANETS } from './shapes.js'

export const PLUS = 5

function makeSpace() {
  let shapes = [PLUS]
  let at = 0
  let goal = 0
  let began = 0
  let onNear = () => {}
  let onOpen = () => {}
  const eye = { yaw: 0.5, pitch: 0.35, spin: 0 }
  const last = () => shapes.length - 1

  const stage = makeStage(PLANETS, {
    draw({ now, dt, w, h, held }) {
      if (!held) {
        at = calm.on ? goal : ease(at, goal, dt, 7)
        if (Math.abs(at - goal) < 0.002) at = goal
        eye.yaw += calm.on ? 0 : (0.25 + eye.spin) * dt
        eye.spin = ease(eye.spin, 0, dt, 2)
        if (!calm.on) eye.pitch = ease(eye.pitch, 0.35, dt, 1.2)
      }
      const m = camera(eye.yaw, eye.pitch).matrix
      const i = clamp(Math.floor(at), 0, last())
      const up = (y) => (h / 2 - y) / (w / 2)
      return {
        cell: 5,
        values: {
          mCam: m,
          mSpin: [...m.slice(0, 6), -m[6], -m[7], -m[8]],
          uFrom: shapes[i],
          uTo: shapes[Math.min(i + 1, last())],
          uMix: clamp(at - i, 0, 1),
          uAt: at,
          uTime: calm.on ? 0 : now / 1000,
          uBig: Math.min(0.6, (h / w) * 0.78),
          uSpot: [0, up(h * 0.47)],
          uLow: up(h),
        },
      }
    },
    onHold: () => (began = at),
    onDrag({ dx, dy, x, w }) {
      eye.yaw -= dx * 0.012
      eye.pitch = clamp(eye.pitch + dy * 0.008, -1.1, 1.3)
      at = clamp(began - x / w, 0, last())
      const near = clamp(Math.round(began - (x / w) * 1.7), 0, last())
      if (near !== goal) onNear((goal = near))
    },
    onDrop: ({ vx }) => (eye.spin = clamp(-vx * 0.012, -6, 6)),
    onTap: () => onOpen(),
  })

  return {
    show(i) {
      goal = clamp(i, 0, last())
      stage.wake()
    },
    // list: the shape number of each roadmap. The plus at the end is added here.
    set(list, i, near, open) {
      shapes = [...list, PLUS]
      goal = clamp(i, 0, last())
      at = clamp(at, 0, last())
      onNear = near
      onOpen = open
      stage.wake()
    },
    jump: () => (at = goal),
    mount: stage.mount,
  }
}

let space = null
export const getSpace = () => (space ||= makeSpace())
