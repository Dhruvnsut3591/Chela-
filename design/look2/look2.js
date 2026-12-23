import { camera, makeHalftone } from './halftone.js'
import { BEAGLE, MINDMAP, PLANETS } from './world.js'

const $ = (id) => document.getElementById(id)
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const ease = (now, goal, dt, speed) => now + (goal - now) * (1 - Math.exp(-dt * speed))
const esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

const DOTS = [
  { name: 'Clean dots', cell: 5, fine: false },
  { name: 'Fine dots', cell: 2.6, fine: true },
  { name: 'Big dots', cell: 7.5, fine: false },
]
const TABS = [
  { id: 'beagle', name: 'Beagle', title: 'Your beagle', hint: 'Drag to turn. Tap to hop.', choices: DOTS.map((d) => d.name) },
  { id: 'board', name: 'Drafts', title: 'Drafts', hint: ['Drag to move around. Tap a square.', 'Drag to spin. Tap a block.'], choices: ['Endless floor', 'Floating blocks'] },
  { id: 'road', name: 'Roadmaps', title: 'Roadmaps', hint: ['Swipe to change. It turns as you drag.', 'Drag to spin. Tap a planet.'], choices: ['One at a time', 'Mind map'] },
]
const PARTS = [
  { name: 'Skills', rows: [['Simple explainer', 'Edit'], ['Episode script', 'Edit'], ['Stickman animation', 'Edit']] },
  { name: 'Chat history', rows: [['Research, general', 'Sample'], ['Study, Revision plan', 'Sample'], ['Content, Scripts', 'Sample']] },
  { name: 'Past work', rows: [['Episode script', 'Sample'], ['Short summary', 'Sample'], ['Captions', 'Sample']] },
]
const MAPS = [
  { name: 'GENAI', side: '30 days', about: 'Your first roadmap. Day 1 is waiting.' },
  { name: 'Sample 2', side: '30 days', about: 'A second roadmap will sit here, with its own shape.' },
  { name: 'Sample 3', side: '30 days', about: 'And a third. Old ones always stay.' },
  { name: 'New roadmap', side: '', about: 'Type a goal and get a 30-day path.' },
]

let tab = 0
const chosen = [0, 0, 0] // the version you see on each tab
const picked = [null, null, null]

// ---- the stage: one canvas, and only the scene you see is drawn ----
const canvas = $('stage')
const painters = {}
let current = canvas
function painter(name, scene) {
  if (!painters[name]) {
    const c = Object.keys(painters).length ? canvas.cloneNode() : canvas
    if (c !== canvas) current.after(c)
    painters[name] = { c, h: makeHalftone(c, scene) }
    listen(c)
  }
  for (const p of Object.values(painters)) p.c.hidden = p !== painters[name]
  current = painters[name].c
  return painters[name].h
}
const colour = (name) => {
  const probe = document.createElement('i')
  probe.style.color = `var(--${name})`
  document.body.append(probe)
  const c = getComputedStyle(probe).color
  probe.remove()
  return c
}
let colours
function readColours() {
  const ink = colour('ink')
  colours = { ink, teal: colour('teal'), night: +ink.match(/\d+/)[0] > 128 ? 1 : 0 }
}

// ---- the beagle ----
const TILE = 1.12
const DOG = 0.72
const dog = { x: 0, z: 0, y: 0, turn: 0, goal: 0, pose: [0, 0, 0, 0], head: [0, 0, 0, 1], look: 0, path: [], hop: null, happy: 0, at: [1, 1], then: null }
const land = [99, 99, 0]
const HOP = 440
const facing = (dx, dz) => Math.atan2(-dz, dx)

function step(now, dt) {
  if (!dog.hop && dog.path.length) {
    const to = dog.path.shift()
    const from = [dog.x, dog.z]
    const goal = [to[0] * TILE, to[1] * TILE]
    if (to[0] !== dog.at[0] || to[1] !== dog.at[1]) dog.goal = facing(goal[0] - from[0], goal[1] - from[1])
    dog.hop = { start: now, from, goal, low: dog.floor || 0, high: tab === 1 && chosen[1] === 1 ? height(to) : 0, to }
    dog.at = to
  }
  let squash = 1
  let air = 0
  let k = 0
  if (dog.hop) {
    const t = clamp((now - dog.hop.start) / (calm.matches ? 1 : HOP), 0, 1)
    k = clamp((t - 0.16) / 0.66, 0, 1)
    air = Math.sin(Math.PI * k)
    if (t < 0.16) squash = 1 - 0.17 * Math.sin((t / 0.16) * Math.PI)
    if (t > 0.82) squash = 1 - 0.15 * Math.sin(((t - 0.82) / 0.18) * Math.PI)
    const { from, goal, low, high, to } = dog.hop
    dog.x = from[0] + (goal[0] - from[0]) * k
    dog.z = from[1] + (goal[1] - from[1]) * k
    dog.floor = low + (high - low) * k
    dog.y = dog.floor + 0.62 * air
    if (t > 0.8) land.splice(0, 3, ...to, 0.14 * Math.sin(((t - 0.8) / 0.2) * Math.PI))
    if (t === 1) {
      dog.hop = null
      dog.y = dog.floor
      land[2] = 0
      dog.happy = 1
      if (!dog.path.length && dog.then) {
        dog.then()
        dog.then = null
      }
    }
  }
  let turn = dog.goal - dog.turn
  turn = Math.atan2(Math.sin(turn), Math.cos(turn))
  dog.turn += turn * (1 - Math.exp(-dt * (calm.matches ? 99 : 16)))
  dog.happy = Math.max(0, dog.happy - dt * 0.35)
  const tilt = dog.hop ? Math.cos(Math.PI * k) * (k > 0 && k < 1 ? 1 : 0) : 0
  const quick = 30
  const still = calm.matches ? 0 : 1
  dog.pose[0] = ease(dog.pose[0], 0.3 * tilt, dt, quick)
  dog.pose[1] = ease(dog.pose[1], 0.75 * air + 0.15 * tilt * air, dt, quick)
  dog.pose[2] = ease(dog.pose[2], -0.85 * air, dt, quick)
  dog.pose[3] = ease(dog.pose[3], 0.6 * air * (k > 0.35 ? 1 : 0.35) + 0.03 * Math.sin(now / 700) * still, dt, 16)
  dog.head[0] = ease(dog.head[0], -0.24 * tilt, dt, quick)
  dog.head[1] = ease(dog.head[1], clamp(dog.look, -0.75, 0.75), dt, 7)
  dog.head[2] = still * (0.12 + 0.42 * dog.happy) * Math.sin(now / (dog.happy > 0.05 ? 62 : 260))
  dog.head[3] = squash * (1 + still * 0.008 * Math.sin(now / 520))
}

// ---- the board ----
const SPOTS = [[-1, -1], [-1, 1], [1, -1]]
const board = { yaw: Math.PI / 4, pitch: 0.62, x: 0, z: 0, vx: 0, vz: 0, spin: 0, lean: 0, pick: -1 }
const height = ([x, z]) => {
  const s = Math.sin(x * 12.7 + z * 78.2) * 43.7
  return -0.36 * (s - Math.floor(s))
}
const same = (a, b) => a[0] === b[0] && a[1] === b[1]

// The shortest way from square to square, never through a piece.
function way(goal) {
  const far = chosen[1] === 1 ? 2 : 9
  const start = dog.hop ? dog.hop.to : dog.at
  const key = (p) => p.join()
  const from = new Map([[key(start), null]])
  const queue = [start]
  while (queue.length) {
    const p = queue.shift()
    if (goal(p)) {
      const path = []
      for (let q = p; from.get(key(q)); q = from.get(key(q))) path.unshift(q)
      return path
    }
    for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const q = [p[0] + dx, p[1] + dz]
      if (Math.max(Math.abs(q[0]), Math.abs(q[1])) > far || from.has(key(q)) || SPOTS.some((s) => same(s, q))) continue
      from.set(key(q), p)
      queue.push(q)
    }
  }
  return null
}
function visit(i) {
  closeSheet()
  board.pick = i
  const next = (p) => Math.abs(p[0] - SPOTS[i][0]) + Math.abs(p[1] - SPOTS[i][1]) === 1
  dog.path = way(next) || []
  const arrive = () => {
    dog.goal = facing(SPOTS[i][0] * TILE - dog.x, SPOTS[i][1] * TILE - dog.z)
    dog.look = 0
    dog.happy = 1
    setTimeout(() => tab === 1 && board.pick === i && openPart(i), calm.matches ? 0 : 260)
  }
  if (dog.path.length || dog.hop) dog.then = arrive
  else arrive()
}

// ---- the roadmaps ----
const road = { at: 0, goal: 0, drag: 0, yaw: 0.5, pitch: 0.35, spin: 0.25, mapYaw: 0.35, mapPitch: 0.42, pick: 0 }
const NODES = [
  [0, 0, 0, 0.3],
  [-0.6, 1.55, 0.7, 0.62],
  [1.2, 0.4, -0.6, 0.6],
  [-1.15, -0.7, -0.6, 0.55],
  [0.65, -1.45, 0.65, 0.4],
]

// ---- drawing ----
let seen = { see: null, view: 1, eye: [0, 0, 0] } // the last camera, to find what a finger touches
const labels = []
function place(names, points) {
  const w = canvas.parentNode.clientWidth
  const h = canvas.parentNode.clientHeight
  if (labels.length !== names.length || names.some((n, i) => labels[i].firstChild.textContent !== n)) {
    $('labels').innerHTML = names.map((n) => `<button><span>${esc(n)}</span></button>`).join('')
    labels.splice(0, 9, ...$('labels').children)
    labels.forEach((b, i) => (b.onclick = () => (tab === 1 ? visit(i) : showMap(i, true))))
  }
  points.forEach((p, i) => {
    const s = toScreen(p, w, h)
    const b = labels[i]
    const half = b.offsetWidth / 2
    b.style.transform = `translate(${clamp(s.x - half, 0, w - half * 2)}px, ${s.y - 24}px)`
    b.style.visibility = s.y < 60 || s.y > h - 10 || s.x < -20 || s.x > w + 20 ? 'hidden' : ''
  })
}
// A point just under a planet, as the eye sees it, however the map is turned.
const below = (n, cam, far) => [0, 1, 2].map((k) => n[k] - cam.matrix[3 + k] * far)
function toScreen(p, w, h) {
  const s = seen.see([p[0] - seen.eye[0], p[1] - seen.eye[1], p[2] - seen.eye[2]])
  return { x: w / 2 + (s[0] / seen.view) * (w / 2), y: h / 2 - (s[1] / seen.view) * (w / 2) }
}

let before = 0
let rough = 1 // grows on a slow phone: bigger and fewer dots
let slow = 0
let wanted = true
function frame(now) {
  requestAnimationFrame(frame)
  if (document.hidden) return
  const dt = Math.min(0.05, (now - before) / 1000)
  before = now
  if (dt > 0.001) slow = clamp(slow + (dt > 0.029 ? 1 : -1), 0, 45)
  if (slow === 45 && rough < 1.6 && location.hash !== '#full') {
    rough *= 1.25
    slow = 0
  }
  if (calm.matches && !wanted && !dog.hop && !dog.path.length) return
  wanted = false
  draw(now, dt)
}
function draw(now, dt) {
  const w = canvas.parentNode.clientWidth
  const h = canvas.parentNode.clientHeight
  const { ink, teal, night } = colours
  const look = DOTS[chosen[0]]
  if (tab < 2) {
    step(now, dt)
    const drawer = painter('beagle', BEAGLE)
    let view, eye, cam, size
    if (tab === 0) {
      if (!finger) board.spin = ease(board.spin, 0, dt, 2.5)
      solo.yaw += board.spin * dt
      view = Math.max(1.4, (1.3 * w) / h)
      eye = [0.12, 0.86, 0]
      cam = camera(solo.yaw, solo.pitch)
      size = 1
      place([], [])
    } else {
      if (!finger) {
        board.x += board.vx * dt
        board.z += board.vz * dt
        board.vx = ease(board.vx, 0, dt, 4)
        board.vz = ease(board.vz, 0, dt, 4)
        board.yaw += board.spin * dt
        board.spin = ease(board.spin, 0, dt, 2.5)
        board.lean = ease(board.lean, 0, dt, 6)
      }
      view = Math.max(2.12, (2.05 * w) / h)
      eye = [board.x, 0.5, board.z]
      cam = camera(board.yaw + board.lean, board.pitch)
      size = DOG
    }
    seen = { see: cam.see, view, eye }
    const floor = (s) => (chosen[1] === 1 ? height(s) : 0)
    const spots = SPOTS.map((s) => [s[0] * TILE, floor(s), s[1] * TILE])
    if (tab === 1) place(PARTS.map((p) => p.name), spots.map((p) => [p[0], p[1] + 1.95, p[2]]))
    if (!drawer) return
    drawer.draw({
      cell: rough * (tab === 0 ? look.cell : [3.2, 2.2, 4.2][chosen[0]]), fine: look.fine, ink, teal,
      values: {
        uView: view, uEye: eye, mCam: cam.matrix, uNight: night,
        uDog: tab === 0 ? [0, dog.y - (dog.floor || 0), 0, 0] : [dog.x, dog.y, dog.z, dog.turn],
        uDogSize: size, uPose: dog.pose, uHead: dog.head, uBoard: tab === 0 ? 0 : 1 + chosen[1], uTile: TILE,
        uPieces3: spots.flat(), uTurn: board.yaw + (calm.matches ? 0 : 0.35 * Math.sin(now / 1500)), uPick: tab === 1 ? board.pick : -1, uLand: land,
      },
    })
  } else if (chosen[2] === 0) {
    if (!finger) {
      road.at = ease(road.at, road.goal, dt, calm.matches ? 99 : 7)
      road.yaw += (calm.matches ? 0 : 0.25 + road.spin) * dt
      road.spin = ease(road.spin, 0, dt, 2)
      road.pitch = ease(road.pitch, 0.35, dt, 1.2)
    }
    place([], [])
    const m = camera(road.yaw, road.pitch).matrix
    // the planet sits between the title and the words, and the clouds stop above the words
    const up = (y) => (h / 2 - y) / (w / 2)
    const low = $('details').offsetTop
    const middle = 62 + (low - 62) * 0.48
    const big = Math.min(0.6, ((low - 62) / w) * 0.78)
    const spin = [...m.slice(0, 6), -m[6], -m[7], -m[8]]
    painter('planets', PLANETS)?.draw({
      cell: rough * 5, fine: false, ink, teal,
      values: { mCam: m, mSpin: spin, uAt: clamp(road.at, 0, 2.999), uTime: calm.matches ? 0 : now / 1000, uNight: night, uBig: big, uSpot: [0, up(middle)], uLow: up(low) },
    })
  } else {
    if (!finger) {
      road.mapYaw += (calm.matches ? 0 : 0.1 + road.spin) * dt
      road.spin = ease(road.spin, 0, dt, 2)
    }
    const cam = camera(road.mapYaw, road.mapPitch)
    const view = Math.max(1.95, (2.6 * w) / (h - 40))
    seen = { see: cam.see, view, eye: [0, 0, 0] }
    place(MAPS.map((m) => m.name), NODES.slice(1).map((n) => below(n, cam, 0.2 + n[3])))
    painter('mindmap', MINDMAP)?.draw({
      cell: rough * 4, fine: false, ink, teal,
      values: { uView: view, uEye: [0, 0, 0], mCam: cam.matrix, uNight: night, uNodes4: NODES.flat(), uTurn: calm.matches ? 0.5 : now / 2600, uPick: road.pick + 1, uTime: calm.matches ? 0 : now / 1000 },
    })
  }
}

// ---- fingers ----
const solo = { yaw: 0.55, pitch: 0.3 }
let finger = null
function listen(c) {
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId)
    finger = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, at: road.at, time: performance.now(), moved: false }
    wanted = true
  }
  c.onpointermove = (e) => {
    if (!finger) return
    wanted = true
    const now = performance.now()
    const dx = e.clientX - finger.x
    const dy = e.clientY - finger.y
    const gap = Math.max(0.008, (now - finger.time) / 1000)
    if (Math.hypot(e.clientX - finger.sx, e.clientY - finger.sy) > 8) finger.moved = true
    Object.assign(finger, { x: e.clientX, y: e.clientY, time: now })
    if (!finger.moved) return
    const w = c.clientWidth
    if (tab === 0) {
      solo.yaw -= dx * 0.011
      solo.pitch = clamp(solo.pitch + dy * 0.007, 0.02, 1.25)
      board.spin = clamp((-dx * 0.011) / gap, -7, 7)
    } else if (tab === 1 && chosen[1] === 0) {
      const u = (seen.view * 2) / w
      const [cy, sy, sp] = [Math.cos(board.yaw), Math.sin(board.yaw), Math.sin(board.pitch)]
      const mx = -dx * u * cy - (dy * u * sy) / sp
      const mz = dx * u * sy - (dy * u * cy) / sp
      board.x = clamp(board.x + mx, -5, 5)
      board.z = clamp(board.z + mz, -5, 5)
      board.vx = clamp(mx / gap, -8, 8)
      board.vz = clamp(mz / gap, -8, 8)
      board.lean = clamp(board.lean - dx * 0.0016, -0.2, 0.2)
    } else if (tab === 1) {
      board.yaw -= dx * 0.009
      board.pitch = clamp(board.pitch + dy * 0.005, 0.3, 1.2)
      board.spin = clamp((-dx * 0.009) / gap, -6, 6)
    } else if (chosen[2] === 0) {
      road.yaw -= dx * 0.012
      road.pitch = clamp(road.pitch + dy * 0.008, -1.1, 1.3)
      road.spin = clamp((-dx * 0.012) / gap, -6, 6)
      road.at = clamp(finger.at - (e.clientX - finger.sx) / w, 0, 2.999)
      const near = Math.round(clamp(finger.at - ((e.clientX - finger.sx) / w) * 1.7, 0, 3))
      if (near !== road.goal) showMap(near)
    } else {
      road.mapYaw -= dx * 0.009
      road.mapPitch = clamp(road.mapPitch + dy * 0.007, -1.1, 1.2)
      road.spin = clamp((-dx * 0.009) / gap, -6, 6)
    }
  }
  c.onpointerup = c.onpointercancel = (e) => {
    const f = finger
    finger = null
    if (!f) return
    if (performance.now() - f.time > 90) board.vx = board.vz = board.spin = road.spin = 0
    if (!f.moved && e.type === 'pointerup') tap(e, c)
  }
}
function tap(e, c) {
  wanted = true
  const box = c.getBoundingClientRect()
  const [x, y, w, h] = [e.clientX - box.left, e.clientY - box.top, box.width, box.height]
  const near = (p, r) => { const s = toScreen(p, w, h); return Math.hypot(s.x - x, s.y - y) < r }
  if (tab === 0) return hopHere()
  if (tab === 1) {
    if (!$('sheet').hidden) return closeSheet()
    const one = w / 2 / seen.view // one unit, in pixels
    const i = SPOTS.findIndex((s) => near([s[0] * TILE, 0.75, s[1] * TILE], one * 0.6))
    if (i >= 0) return visit(i)
    if (near([dog.x, dog.y + 0.55, dog.z], one * 0.45)) return hopHere()
    // where on the floor is the finger?
    const { matrix: m } = camera(board.yaw, board.pitch)
    const [a, b] = [((x - w / 2) / (w / 2)) * seen.view, ((h / 2 - y) / (w / 2)) * seen.view]
    const o = [0, 1, 2].map((k) => seen.eye[k] + m[k] * a + m[3 + k] * b)
    const t = -(o[1] + (chosen[1] === 1 ? 0.18 : 0)) / m[7]
    const goal = [Math.round((o[0] + m[6] * t) / TILE), Math.round((o[2] + m[8] * t) / TILE)]
    const path = way((p) => same(p, goal))
    if (path) {
      board.pick = -1
      dog.then = null
      dog.path = path
    }
  } else if (chosen[2] === 1) {
    const one = w / 2 / seen.view
    const i = NODES.slice(1).findIndex((n) => near(n, one * n[3] * 1.3))
    if (i >= 0) showMap(i, true)
  } else openMap()
}
function hopHere() {
  if (!dog.hop) dog.path.unshift(dog.at)
}
// The beagle looks around by itself now and then, and at your finger when it is near.
setInterval(() => (dog.look = finger || dog.hop ? 0 : (Math.random() - 0.5) * 1.3), 2200)

// ---- words on the screen ----
function openSheet(html) {
  $('sheet').hidden = false
  $('sheet').innerHTML = html
  $('sheet').querySelectorAll('[data-close]').forEach((b) => (b.onclick = closeSheet))
}
function closeSheet() {
  $('sheet').hidden = true
  board.pick = -1
  wanted = true
}
const head = (t) => `<h2 id="sheet-title">${esc(t)}<button class="close" data-close>Close</button></h2>`
function openPart(i) {
  openSheet(`${head(PARTS[i].name)}<ul>${PARTS[i].rows.map(([a, b]) => `<li>${esc(a)}<span>${esc(b)}</span></li>`).join('')}</ul>`)
}
const BLOG = '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M11 9h21l5 5v24H16l-5-5z" fill="var(--teal)"/><path d="M8 6h21l5 5v24H8z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><path d="M13 14h9M13 20h16M13 26h16" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/></svg>'
const VIDEO = '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M9 14l4-3h26v22l-4 4H9z" fill="var(--teal)"/><path d="M5 9h30v24H5z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><path d="M16 15l10 6-10 6z" fill="var(--ink)"/></svg>'
function openMap() {
  const m = MAPS[road.goal]
  if (road.goal === 3) return openSheet(`${head('New roadmap')}<p>In the app, you type your goal here and a new path is added.</p>`)
  openSheet(`${head(`${m.name}, Day 1`)}<div class="links"><div>${BLOG}<span>Blog<small>Add link</small></span></div><div>${VIDEO}<span>Video<small>Add link</small></span></div></div><p>In the app, the spaceship path opens here. Each day has these two logos, and a tap opens the link you added.</p>`)
}
function showMap(i, open) {
  road.goal = road.pick = i
  wanted = true
  const m = MAPS[i]
  $('about').innerHTML = `<h2>${esc(m.name)}<small>${m.side}</small></h2><p>${esc(m.about)}</p><button class="main">${i === 3 ? 'Make a roadmap' : 'Open roadmap'}</button>`
  $('about').lastChild.onclick = openMap
  ;[...$('names').children].forEach((b, k) => {
    b.toggleAttribute('aria-current', k === i)
    if (k === i) $('names').scrollTo({ left: b.offsetLeft - ($('names').clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' })
  })
  if (open) openMap()
}

const letter = (i) => 'ABC'[i]
function show() {
  const t = TABS[tab]
  const v = chosen[tab]
  $('title').textContent = t.title
  $('hint').textContent = Array.isArray(t.hint) ? t.hint[v] : t.hint
  $('details').hidden = !(tab === 2 && v === 0)
  $('choices').innerHTML = t.choices.map((c, i) => `<button aria-pressed="${i === v}">${letter(i)}. ${c}</button>`).join('')
  ;[...$('choices').children].forEach((b, i) => (b.onclick = () => change(tab, i)))
  ;[...document.querySelector('header nav').children].forEach((b, i) => b.toggleAttribute('aria-current', i === tab))
  const done = picked.every((p) => p !== null) && picked[tab] === v
  $('pick').textContent = done ? `Copy my picks: ${TABS.map((x, i) => `${x.name} ${letter(picked[i])}`).join(', ')}` : picked[tab] === v ? `You picked ${letter(v)}` : `Pick ${letter(v)}`
}
function change(nextTab, version) {
  closeSheet()
  dog.path = []
  dog.then = dog.hop = null
  if (nextTab !== tab || version !== undefined) {
    tab = nextTab
    if (version !== undefined) chosen[tab] = version
    if (tab === 1) {
      const blocks = chosen[1] === 1
      dog.at = [1, 1]
      Object.assign(dog, { x: TILE, z: TILE, floor: blocks ? height(dog.at) : 0, goal: facing(1, -0.3), turn: facing(1, -0.3), look: 0 })
      Object.assign(board, { x: 0, z: 0, vx: 0, vz: 0, spin: 0, yaw: Math.PI / 4, pitch: blocks ? 0.7 : 0.62 })
    } else dog.floor = 0
    dog.y = dog.floor
  }
  show()
  wanted = true
}
document.querySelector('header nav').innerHTML = TABS.map((t) => `<button>${t.name}</button>`).join('')
;[...document.querySelector('header nav').children].forEach((b, i) => (b.onclick = () => change(i)))
$('names').innerHTML = MAPS.map((m) => `<button>${esc(m.name)}</button>`).join('')
;[...$('names').children].forEach((b, i) => (b.onclick = () => showMap(i)))
$('pick').onclick = async () => {
  if (picked.every((p) => p !== null) && picked[tab] === chosen[tab]) {
    const words = TABS.map((x, i) => `${x.name} ${letter(picked[i])}`).join(', ')
    try {
      await navigator.clipboard.writeText(words)
      $('pick').textContent = 'Copied. Paste it in our chat.'
    } catch {
      $('pick').textContent = `Send me: ${words}`
    }
    return
  }
  picked[tab] = chosen[tab]
  const next = picked.indexOf(null)
  change(next < 0 ? tab : next)
}
$('look').onclick = () => {
  document.documentElement.dataset.theme = colours.night ? 'light' : 'dark'
  readColours()
  wanted = true
}
new MutationObserver(() => { readColours(); wanted = true }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColours(); wanted = true })
addEventListener('resize', () => (wanted = true))

readColours()
showMap(0)
show()
requestAnimationFrame(frame)
