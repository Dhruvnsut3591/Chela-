// The Drafts board: floating blocks you can spin, and a beagle that hops to the part you tap.
import { camera } from '../dots/shapes.js'
import { clamp, ease, makeStage } from '../dots/stage.js'
import { calm } from '../motion/calm.js'
import { MOTION } from '../motion/timings.js'
import { BOARD } from './world.js'

const TILE = 1.12
const EDGE = 2 // blocks go from -2 to 2 both ways
export const PIECES = [
  [-1, -1], // Skills
  [-1, 1], // Chat history
  [1, -1], // Past work
]

const same = (a, b) => a[0] === b[0] && a[1] === b[1]
const facing = (dx, dz) => Math.atan2(-dz, dx)

// How high each block floats. The same sum is in world.js.
export function height([x, z]) {
  const s = Math.sin(x * 12.7 + z * 78.2) * 43.7
  return -0.36 * (s - Math.floor(s))
}

// The shortest way from block to block, never through a piece. null when there is no way.
export function findWay(start, isGoal) {
  const key = (p) => p.join()
  const from = new Map([[key(start), null]])
  const queue = [start]
  while (queue.length) {
    const p = queue.shift()
    if (isGoal(p)) {
      const way = []
      for (let q = p; from.get(key(q)); q = from.get(key(q))) way.unshift(q)
      return way
    }
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ]) {
      const q = [p[0] + dx, p[1] + dz]
      const out = Math.max(Math.abs(q[0]), Math.abs(q[1])) > EDGE
      if (out || from.has(key(q)) || PIECES.some((s) => same(s, q))) continue
      from.set(key(q), p)
      queue.push(q)
    }
  }
  return null
}
const beside = (piece) => (p) => Math.abs(p[0] - piece[0]) + Math.abs(p[1] - piece[1]) === 1

function makeBoard() {
  const start = [1, 1]
  const dog = {
    at: start,
    x: start[0] * TILE,
    z: start[1] * TILE,
    y: height(start),
    floor: height(start),
    turn: facing(1, -0.3),
    goal: facing(1, -0.3),
    pose: [0, 0, 0, 0], // body, front legs, back legs, ears
    head: [0, 0, 0, 1], // nod, look, tail, squash
    look: 0,
    lookAgain: 0,
    way: [],
    hop: null,
    happy: 0,
    openAt: 0,
  }
  const land = [99, 99, 0]
  const eye = { yaw: Math.PI / 4, pitch: 0.7, spin: 0 }
  let pick = -1
  let arrive = null // what to do when the beagle gets there
  let labels = []
  let open = () => {}
  let seen = null // the last camera, to find what a finger touches

  function moveDog(now, dt) {
    if (!dog.hop && dog.way.length) {
      const to = dog.way.shift()
      const goal = [to[0] * TILE, to[1] * TILE]
      if (!same(to, dog.at)) dog.goal = facing(goal[0] - dog.x, goal[1] - dog.z)
      const long = dog.way.length ? MOTION.hops : MOTION.hop
      dog.hop = { start: now, long, from: [dog.x, dog.z], goal, low: dog.floor, high: height(to), to }
      dog.at = to
    }
    let squash = 1
    let air = 0
    let k = 0
    if (dog.hop) {
      const { start, long, from, goal, low, high, to } = dog.hop
      const t = clamp((now - start) / (calm.on ? 1 : long), 0, 1)
      k = clamp((t - 0.16) / 0.66, 0, 1)
      air = Math.sin(Math.PI * k)
      if (t < 0.16) squash = 1 - 0.17 * Math.sin((t / 0.16) * Math.PI)
      if (t > 0.82) squash = 1 - 0.15 * Math.sin(((t - 0.82) / 0.18) * Math.PI)
      dog.x = from[0] + (goal[0] - from[0]) * k
      dog.z = from[1] + (goal[1] - from[1]) * k
      dog.floor = low + (high - low) * k
      dog.y = dog.floor + 0.62 * air
      // The block sinks a little under the landing.
      if (t > 0.8) land.splice(0, 3, ...to, 0.14 * Math.sin(((t - 0.8) / 0.2) * Math.PI))
      if (t === 1) {
        dog.hop = null
        dog.y = dog.floor
        land[2] = 0
        dog.happy = 1
        if (!dog.way.length && arrive) {
          dog.goal = facing(spots[pick][0] - dog.x, spots[pick][2] - dog.z)
          dog.openAt = now + (calm.on ? 0 : MOTION.look)
        }
      }
    }
    if (arrive && !dog.hop && !dog.way.length && now >= dog.openAt) {
      const f = arrive
      arrive = null
      f()
    }
    if (now > dog.lookAgain) {
      dog.look = calm.on ? 0 : (Math.random() - 0.5) * 1.3
      dog.lookAgain = now + 1800 + Math.random() * 1600
    }
    const turn = Math.atan2(Math.sin(dog.goal - dog.turn), Math.cos(dog.goal - dog.turn))
    dog.turn += turn * (calm.on ? 1 : 1 - Math.exp(-dt * 16))
    dog.happy = Math.max(0, dog.happy - dt * 0.35)
    const { pose, head, happy } = dog
    const move = calm.on ? 0 : 1
    const nose = dog.hop && k > 0 && k < 1 ? Math.cos(Math.PI * k) * move : 0
    air *= move
    pose[0] = ease(pose[0], 0.3 * nose, dt, 30)
    pose[1] = ease(pose[1], 0.75 * air + 0.15 * nose * air, dt, 30)
    pose[2] = ease(pose[2], -0.85 * air, dt, 30)
    pose[3] = ease(pose[3], 0.6 * air * (k > 0.35 ? 1 : 0.35) + 0.03 * Math.sin(now / 700) * move, dt, 16)
    head[0] = ease(head[0], -0.24 * nose, dt, 30)
    head[1] = calm.on ? 0 : ease(head[1], dog.hop ? 0 : dog.look, dt, 7)
    head[2] = move * (0.12 + 0.42 * happy) * Math.sin(now / (happy > 0.05 ? 62 : 260))
    head[3] = squash * (1 + move * 0.008 * Math.sin(now / 520))
  }

  const toScreen = (p, w, h) => {
    const s = seen.see([p[0], p[1] - seen.up, p[2]])
    return { x: w / 2 + (s[0] / seen.view) * (w / 2), y: h / 2 - (s[1] / seen.view) * (w / 2) }
  }
  const spots = PIECES.map((p) => [p[0] * TILE, height(p), p[1] * TILE])

  const stage = makeStage(BOARD, {
    draw({ now, dt, w, h, held }) {
      moveDog(now, dt)
      if (!held) {
        eye.yaw += eye.spin * dt
        eye.spin = calm.on ? 0 : ease(eye.spin, 0, dt, 2.5)
      }
      const cam = camera(eye.yaw, eye.pitch)
      seen = { see: cam.see, matrix: cam.matrix, view: Math.max(2.12, (2.1 * w) / h), up: 0.42 }
      spots.forEach(([x, y, z], i) => {
        const label = labels[i]
        if (!label) return
        const s = toScreen([x, y + 1.95, z], w, h)
        const half = label.offsetWidth / 2
        label.style.transform = `translate(${clamp(s.x - half, 4, w - half * 2 - 4)}px, ${clamp(s.y - 24, 0, h - 48)}px)`
      })
      return {
        cell: 3.2,
        busy: Boolean(dog.hop || dog.way.length || arrive),
        values: {
          uView: seen.view,
          uEye: [0, seen.up, 0],
          mCam: cam.matrix,
          uDog: [dog.x, dog.y, dog.z, dog.turn],
          uDogSize: 0.8,
          uPose: dog.pose,
          uHead: dog.head,
          uTile: TILE,
          uPieces3: spots.flat(),
          uTurn: eye.yaw + (calm.on ? 0 : 0.35 * Math.sin(now / 1500)),
          uPick: pick,
          uLand: land,
        },
      }
    },
    onDrag({ dx, dy }) {
      eye.yaw -= dx * 0.009
      eye.pitch = clamp(eye.pitch + dy * 0.005, 0.3, 1.2)
    },
    onDrop: ({ vx }) => (eye.spin = clamp(-vx * 0.009, -6, 6)),
    onTap({ x, y, w, h }) {
      const one = w / 2 / seen.view // one step in the scene, in pixels
      const near = (p, r) => {
        const s = toScreen(p, w, h)
        return Math.hypot(s.x - x, s.y - y) < r * one
      }
      const i = spots.findIndex((s) => near([s[0], s[1] + 0.8, s[2]], 0.62))
      if (i >= 0) return visit(i)
      if (near([dog.x, dog.y + 0.55, dog.z], 0.45)) return walk([dog.at, ...dog.way])
      // Which block is under the finger?
      const m = seen.matrix
      const [a, b] = [((x - w / 2) / (w / 2)) * seen.view, ((h / 2 - y) / (w / 2)) * seen.view]
      const o = [0, seen.up, 0].map((e, k) => e + m[k] * a + m[3 + k] * b)
      const t = -(o[1] + 0.18) / m[7]
      const goal = [Math.round((o[0] + m[6] * t) / TILE), Math.round((o[2] + m[8] * t) / TILE)]
      const way = findWay(dog.at, (p) => same(p, goal))
      if (way) walk(way)
    },
  })

  function walk(way) {
    pick = -1
    arrive = null
    dog.way = way
    stage.wake()
  }

  // The beagle hops next to a piece, and that part opens. A second tap opens it at once.
  function visit(i) {
    if (pick === i && arrive) return open(i)
    walk(findWay(dog.at, beside(PIECES[i])) || [])
    pick = i
    arrive = () => open(i)
    if (!dog.way.length && !dog.hop) {
      // Already there: one small hop on the spot, then open.
      dog.way = [dog.at]
    }
    stage.wake()
  }

  return {
    visit,
    // labels: the three buttons that float above the pieces. onOpen(i): the beagle got to piece i.
    mount(host, buttons, onOpen) {
      labels = buttons
      open = onOpen
      const leave = stage.mount(host)
      return () => {
        // Whatever was still going on is finished, so the beagle waits there when you come back.
        const last = dog.way.at(-1) || dog.at
        Object.assign(dog, { at: last, way: [], hop: null, x: last[0] * TILE, z: last[1] * TILE })
        dog.floor = dog.y = height(last)
        land[2] = 0
        pick = -1
        arrive = null
        labels = []
        leave()
      }
    },
  }
}

let board = null
export const getBoard = () => (board ||= makeBoard())
