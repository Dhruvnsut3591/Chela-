// The dot robot and the 3D orbit of agents. Plain drawing code, with no React inside.
import FACE from './face.js'
import { makePainter } from './painter.js'
import { AGENTS, NAMES, TICK } from '../art/agents.js'
import { onColours, readColours } from '../art/colours.js'
import { calm } from '../motion/calm.js'
import { fade } from '../motion/fly.js'

const TAU = Math.PI * 2
const rnd = (a, b) => a + Math.random() * (b - a)

const LAYOUT = `
<div class="scene">
  <canvas></canvas><canvas></canvas>
  <i class="middle" data-fly></i>
  <button class="core"></button>
  <div class="name"></div>
  <div class="set agents">${NAMES.map((k) => `<button data-a="${k}"><i></i><span>${k}</span></button>`).join('')}</div>
  <div class="set tools"></div>
</div>
<button class="open-agents">
  <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5" fill="currentColor"/><circle cx="12" cy="12" r="9" stroke-dasharray=".1 5.55" stroke-width="3"/></svg>
  <span></span>
</button>`

// onAgent(name): an agent was tapped. onTool(agent, tool): one of its small dots was tapped.
// onBack(): the middle was tapped while an agent is open. onHint(): the orbit opened.
export function createScene(hero, { onAgent, onTool, onBack, onHint }) {
  hero.innerHTML = LAYOUT
  const find = (name) => hero.querySelector(name)
  const scene = find('.scene')
  const [glCanvas, cv] = scene.querySelectorAll('canvas')
  const core = find('.core')
  const label = find('.name')
  const sets = { agents: find('.agents'), tools: find('.tools') }
  const button = find('.open-agents')
  const cx = cv.getContext('2d')

  // Everything we listen to stops when the scene is removed.
  const stop = new AbortController()
  const listen = (target, name, f, options = {}) =>
    target.addEventListener(name, f, { ...options, signal: stop.signal })
  const timers = []

  /* ---------- The robot head: our own shape, stored as dots in face.js ---------- */
  const P = [],
    raw = Uint8Array.from(atob(FACE), (c) => c.charCodeAt(0)),
    D = new Int16Array(raw.buffer)
  for (let i = 0; i < D.length; i += 7)
    P.push({
      kind: D[i + 6] & 3,
      mini: D[i + 6] > 3,
      x3: D[i] / 16e3,
      y3: D[i + 1] / 16e3,
      z3: D[i + 2] / 16e3,
      nx: D[i + 3] / 16e3,
      ny: D[i + 4] / 16e3,
      nz: D[i + 5] / 16e3,
    })
  // Loose dots: a tilted orbit while closed, flat orbits when open.
  const HEAD = P.length
  for (let i = 0; i < 240; i++) P.push({ ring: 1, a: (i / 240) * TAU })
  let far = 0
  P.forEach((p, i) => {
    p.i = i
    p.vx = p.vy = 0
    if (!p.mini) {
      p.lane = far % 3
      p.b = far * 2.399963
      far++
    }
  })
  const PER = [90, 150, 110],
    COUNTS = [0, 0, 0]
  P.forEach((p) => {
    if (!p.mini) {
      const k = COUNTS[p.lane]++
      p.show = k < PER[p.lane]
      p.b = (k / PER[p.lane]) * TAU
    }
  })
  const MINI = P.filter((p) => p.mini)
  MINI.forEach((p, i) => (p.m = i))
  // Each agent picture is measured once, one at a time after opening, so a tap never has to wait.
  const ICONS = {},
    STEPS = 200
  function iconPoints(k, path = AGENTS[k].path) {
    if (ICONS[k]) return ICONS[k]
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    e.setAttribute('d', path)
    const L = e.getTotalLength(),
      q = Array.from({ length: STEPS }, (_, i) => e.getPointAtLength((L * i) / STEPS))
    return (ICONS[k] = MINI.map((_, i) => {
      const a = q[i % STEPS]
      return [(a.x - 12) * 3.5 + rnd(-0.5, 0.5), (a.y - 12) * 3.5 + rnd(-0.5, 0.5), (i % 3) * 7 - 7]
    }))
  }
  NAMES.forEach((k, i) => timers.push(setTimeout(iconPoints, 1400 + i * 150, k)))
  timers.push(setTimeout(iconPoints, 2400, 'tick', TICK))

  /* ---------- Scene ---------- */
  let W = 0,
    H = 0,
    state = 'face',
    agent = null,
    icon = null,
    ptr = null,
    spin = 0,
    last = 0,
    raf = 0,
    seen = true,
    dark = true,
    ink = '#fff',
    teal = '#0ff',
    paper = '#000',
    glad = 0,
    openT = -9,
    tickT = -9,
    yaw = -0.36,
    pitch = 0,
    ty = -0.36,
    tp = 0,
    use = P.length,
    slow = 0,
    frames = 0,
    appear = 0
  const TILT = -0.24,
    S = () => Math.min(1.42, H / 400, W / 272),
    WIDE = () => Math.min(158 * S(), W / 2 - 10) // half the width of the loose orbit around the robot
  function orbit(a, k = 1) {
    const s = S(),
      X = Math.cos(a) * WIDE() * k,
      Y = Math.sin(a) * 50 * k * s
    return [
      W / 2 + X * Math.cos(TILT) - Y * Math.sin(TILT),
      H / 2 + 52 * s + X * Math.sin(TILT) + Y * Math.cos(TILT),
      Math.sin(a),
    ]
  }
  const radii = () => [Math.min(150, W / 2 - 50), Math.min(state === 'tools' ? 132 : 172, H / 2 - 54)]
  // The open orbit is a real ring in 3D. Drag sideways to spin it, up or down to tilt it; the logos turn with your finger.
  const PIC = Object.fromEntries(NAMES.map((k) => [k, new Path2D(AGENTS[k].path)])),
    REST = 0.42
  let Q = 1,
    ang = 0,
    angV = 0,
    tilt = REST,
    turn = 0,
    turnV = 0,
    roll = 0, // how far you turned the robot
    rollV = 0,
    nod = 0,
    drag = null,
    moved = false,
    openAt = -9,
    from = [],
    N = []
  const count = () => (state === 'tools' ? AGENTS[agent].tools.length : 6),
    back = (u) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2
  function ring(a, k = 1) {
    const [r, q] = radii(),
      z = Math.sin(a) * r * k * Math.sin(tilt),
      f = 1 + z / 520
    return [W / 2 + Math.cos(a) * r * k * f, H / 2 - 6 + Math.sin(a) * q * k * Math.cos(tilt) * f, z, f]
  }
  let Rr = 1,
    Rq = 1,
    Rz = 0
  const LANE = [0.58, 1, 1.27],
    SPEED = [0.16, -0.06, 0.04],
    GLOW = [0.6, 0.85, 0.36]
  function nodes() {
    const n = count()
    N = Array.from({ length: n }, (_, i) => {
      const p = ring(-Math.PI / 2 + (i * TAU) / n + ang),
        u = calm.on ? 1 : Math.max(0, Math.min(1, (spin - openAt - i * 0.035) / 0.42)),
        e = back(u),
        o = from[i] || [W / 2, H / 2]
      return {
        i,
        x: o[0] + (p[0] - o[0]) * e,
        y: o[1] + (p[1] - o[1]) * e,
        z: p[2],
        s: p[3] * (0.14 + 0.86 * e),
        u,
      }
    })
    const b = sets[state].children
    for (const p of N) {
      const e = b[p.i]
      if (!e) continue
      const t = `translate(${p.x.toFixed(1)}px,${(p.y + (p.s - 1) * 24).toFixed(1)}px)`
      if (e.at !== t) e.style.transform = e.at = t
      e.style.opacity = Math.min(1, p.u * 1.6)
    }
  }
  function settle(dt) {
    const n = count(),
      step = TAU / n,
      k = Math.min(1, dt * 7)
    if (!drag) {
      ang += angV * dt
      angV *= Math.exp(-4 * dt)
      const g = Math.round((ang + angV * 0.25) / step) * step
      ang += (g - ang) * k * Math.max(0, 1 - Math.abs(angV) / 2)
      turn += turnV * dt
      turnV *= Math.exp(-3 * dt)
      turn += (Math.round(turn / TAU) * TAU - turn) * k * 0.7 * Math.max(0, 1 - Math.abs(turnV) / 4)
      nod -= nod * k
      tilt += (REST - tilt) * k * 0.7
    }
  }
  const LOGO = (p) => [
    turn + (calm.on ? 0 : Math.sin(spin * 1.1 + p * 1.05) * 0.3),
    nod + (calm.on ? 0 : Math.cos(spin * 0.9 + p * 1.3) * 0.14),
  ]
  function plane(x, y, s, ry, rx, w) {
    cx.setTransform(Q, 0, 0, Q, 0, 0)
    cx.transform(
      Math.cos(ry) * s,
      Math.sin(ry) * Math.sin(rx) * s,
      0,
      Math.cos(rx) * s,
      x + w * s * Math.sin(ry),
      y - w * s * Math.cos(ry) * Math.sin(rx),
    )
  }
  function logo(p) {
    const [ry, rx] = LOGO(p.i),
      faced = Math.cos(ry) * Math.cos(rx) >= 0,
      path = PIC[NAMES[p.i]],
      coin = (w) => {
        plane(p.x, p.y, p.s, ry, rx, w)
        cx.lineWidth = 1.6
        cx.strokeStyle = teal
        cx.beginPath()
        cx.arc(0, 0, 29, 0, TAU)
        if (w > -7) {
          cx.fillStyle = paper
          cx.fill()
        }
        cx.stroke()
      },
      icon = () => {
        const L = 5
        for (let j = 0; j < L; j++) {
          const q = faced ? j : L - 1 - j,
            top = j === L - 1
          plane(p.x, p.y, p.s * 1.22, ry, rx, 1 + q * 1.6)
          cx.translate(-12, -12)
          cx.lineWidth = 2
          cx.strokeStyle = top ? ink : teal
          cx.stroke(path)
        }
      }
    cx.lineCap = cx.lineJoin = 'round'
    if (faced) {
      coin(-8)
      coin(-4)
      icon()
    } else {
      icon()
      coin(-4)
      coin(-8)
    }
    cx.setTransform(Q, 0, 0, Q, 0, 0)
  }
  function ball(p) {
    const r = 9.5 * p.s
    cx.fillStyle = paper
    cx.beginPath()
    cx.arc(p.x, p.y, r + 5, 0, TAU)
    cx.fill()
    cx.fillStyle = teal
    cx.beginPath()
    cx.arc(p.x, p.y, r, 0, TAU)
    cx.fill()
    cx.fillStyle = dark ? ink : paper
    cx.beginPath()
    cx.arc(p.x - r * 0.32, p.y - r * 0.36, r * 0.24, 0, TAU)
    cx.fill()
  }
  const out = { x: 0, y: 0, l: 0, t: 0 }
  let cyw,
    syw,
    cp,
    sp,
    lid = 1,
    lookX = 0,
    lookY = 0,
    blinkAt = 3
  function target(p) {
    const X = W / 2,
      Y = H / 2,
      s = S(),
      ticking = spin - tickT
    if (p.i < HEAD && state === 'face' && ticking > 0.1 && ticking < 0.74) {
      // finished a task: the dots make a tick inside a circle
      if (p.mini) {
        const q = ICONS.tick[p.m]
        out.x = X + q[0] * 1.5 + q[2] * 0.5
        out.y = Y - 14 + q[1] * 1.5
        out.l = 1
        out.t = q[2] > 0 ? 0 : 1
      } else {
        const a = p.b,
          k = (108 + p.lane * 8) * s
        out.x = X + Math.cos(a) * k
        out.y = Y - 14 + Math.sin(a) * k
        out.l = p.show ? 0.8 : 0
        out.t = 1
      }
      return
    }
    if (p.i < HEAD && (state === 'face' || (p.mini && state === 'agents'))) {
      const k = state === 'face' ? 122 * s : 43 * s,
        px = p.kind === 2 ? p.x3 + lookX * 0.07 : p.x3,
        x1 = px * cyw + p.z3 * syw,
        z1 = p.z3 * cyw - px * syw,
        py = p.kind === 2 ? 0.07 + (p.y3 - 0.07) * lid + lookY * 0.05 : p.y3,
        y1 = py * cp - z1 * sp,
        z2 = z1 * cp + py * sp
      const nx = p.nx * cyw + p.nz * syw,
        n1 = p.nz * cyw - p.nx * syw,
        ny = p.ny * cp - n1 * sp,
        nz = n1 * cp + p.ny * sp,
        f = 1 + z2 * 0.09
      out.x = X + x1 * k * f
      out.y = Y - (y1 + 0.17) * k * f
      if (nz < -0.02) {
        out.l = 0
        out.t = 0
        return
      }
      const L = Math.max(0, -nx * 0.42 + ny * 0.42 + nz * 0.62),
        low = p.y3 < -1 ? Math.max(0.12, 1 + (p.y3 + 1) * 4) : 1
      if (p.kind === 2) {
        out.l = 1
        out.t = 0
      } else if (p.kind) {
        out.l = Math.min(1, 0.45 + L * 0.6) * low
        out.t = p.kind === 3 ? 1 : 0
      } else if (dark) {
        out.l = Math.min(1, 0.1 + L * L * 0.95) * low
        out.t = L < 0.5 ? 1 : 0
      } else {
        out.l = Math.min(1, Math.max(0.16, 0.95 - L * 0.85)) * low
        out.t = L > 0.55 ? 1 : 0
      }
      return
    }
    if (p.mini) {
      const q = icon[p.m],
        z = q[2] * cyi - q[0] * syi
      out.x = X + q[0] * cyi + q[2] * syi
      out.y = Y - 10 + q[1] * cxi - z * sxi
      out.l = 1
      out.t = q[2] > 0 ? 0 : 1
      return
    }
    if (state === 'face') {
      const o = orbit(p.a + spin * 0.12)
      out.x = o[0]
      out.y = o[1]
      const hid = o[2] < 0 && Math.hypot((o[0] - X) / (92 * s), (o[1] - Y + 14 * s) / (128 * s)) < 1
      out.l = hid ? 0 : 0.35 + (0.3 * (o[2] + 1)) / 2
      out.t = 0
      return
    }
    const a = p.b + ang * 0.6 + spin * SPEED[p.lane],
      k = LANE[p.lane],
      sn = Math.sin(a),
      z = sn * k * Rz,
      f = 1 + z / 520
    out.x = X + Math.cos(a) * k * Rr * f
    out.y = Y - 6 + sn * k * Rq * f
    out.l = p.show ? Math.max(0.12, GLOW[p.lane] * (1 + z / 190)) : 0
    out.t = p.lane === 0 ? 1 : 0
  }
  let cyi = 1,
    syi = 0,
    cxi = 1,
    sxi = 0
  function view() {
    const [a, b] = LOGO(0)
    cyi = Math.cos(a)
    syi = Math.sin(a)
    cxi = Math.cos(b)
    sxi = Math.sin(b)
    cyw = Math.cos(yaw + roll)
    syw = Math.sin(yaw + roll)
    cp = Math.cos(pitch)
    sp = Math.sin(pitch)
  }
  const painter = makePainter(glCanvas, P.length)
  const B = Array.from({ length: 18 }, () => [])
  function run(dt, snap) {
    spin += dt
    const idle = ptr ? 0 : Math.sin(spin * 0.45) * 0.16,
      m = Math.min(1, dt * 6)
    yaw += (ty + idle - yaw) * m
    // Let go, and the robot turns on for a moment, then faces you again.
    if (!drag && roll) {
      roll += rollV * dt
      rollV *= Math.exp(-2.4 * dt)
      const home = Math.round(roll / TAU) * TAU
      roll += (home - roll) * Math.min(1, dt * 4) * Math.max(0, 1 - Math.abs(rollV) / 3)
      if (Math.abs(home - roll) < 0.002 && Math.abs(rollV) < 0.05) roll = rollV = 0
    }
    pitch += (tp - pitch) * m
    view()
    lookX += ((ptr ? ty * 1.1 : 0) - lookX) * m
    lookY += ((ptr ? tp * 2.5 : 0) - lookY) * m
    if (spin > blinkAt + 0.18) blinkAt = spin + rnd(2.5, 5.5)
    const e = spin - blinkAt
    lid =
      spin - openT < 0.8
        ? 0.08
        : glad > spin
          ? 0.3
          : e > 0 && e < 0.18
            ? Math.max(0.1, Math.abs(e / 0.09 - 1))
            : 1
    appear = Math.min(1, appear + dt * 2)
    if (state !== 'face') {
      settle(dt)
      nodes()
      const [r, q] = radii()
      Rr = r
      Rq = q * Math.cos(tilt)
      Rz = r * Math.sin(tilt)
    }
    for (const b of B) b.length = 0
    painter.clear()
    const opening = spin - openT < 1.2
    const f = Math.exp(-13 * dt),
      k = 95 * dt
    for (let i = 0; i < P.length; i++) {
      const p = P[i]
      if (i < HEAD && i >= use && !p.mini) continue
      if (state !== 'face' && !p.mini && !p.show && p.l < 0.03) continue
      target(p)
      if (opening && spin - openT < p.wait) {
        p.l = 0
        if (i >= HEAD) {
          p.x = out.x
          p.y = out.y
        }
        continue
      }
      if (snap) {
        p.x = out.x
        p.y = out.y
        p.l = out.l
        p.vx = p.vy = 0
      } else {
        let x = out.x,
          y = out.y
        if (ptr && state === 'face' && p.kind !== 2) {
          const dx = x - ptr.x,
            dy = y - ptr.y,
            d = Math.hypot(dx, dy) || 1,
            R = 62
          if (d < R) {
            const g = (1 - d / R) * (p.kind ? 8 : 20)
            x += ((dx / d) * 0.8 - (dy / d) * 0.6) * g
            y += ((dy / d) * 0.8 + (dx / d) * 0.6) * g
          }
        }
        p.vx = (p.vx + (x - p.x) * k) * f
        p.vy = (p.vy + (y - p.y) * k) * f
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.l += (out.l - p.l) * Math.min(1, dt * 9)
      }
      const l = p.l * appear
      if (l <= 0.03) continue
      if (!painter.add(p.x, p.y, l, out.t)) B[Math.min(8, (l * 9) | 0) + (out.t ? 9 : 0)].push(p)
    }
  }
  function draw() {
    cx.clearRect(0, 0, W, H)
    if (state !== 'face') {
      cx.lineWidth = 1.5
      for (const p of N) {
        const dx = p.x - W / 2,
          dy = p.y - H / 2,
          d = Math.hypot(dx, dy)
        if (d < 96) continue
        const a = 56 / d,
          b = 1 - 36 / d,
          o = Math.max(0.2, 0.4 + p.z / 300)
        cx.globalAlpha = o
        cx.strokeStyle = teal
        cx.beginPath()
        cx.moveTo(W / 2 + dx * a, H / 2 + dy * a)
        cx.lineTo(W / 2 + dx * b, H / 2 + dy * b)
        cx.stroke()
        if (!calm.on) {
          const u = a + (b - a) * ((spin * 0.55 + p.i * 0.37) % 1)
          cx.globalAlpha = 1
          cx.fillStyle = ink
          cx.beginPath()
          cx.arc(W / 2 + dx * u, H / 2 + dy * u, 2.8, 0, TAU)
          cx.fill()
        }
      }
    }
    cx.globalAlpha = 1
    if (painter.paint(cv, W, H, Q)) {
      // done by the graphics chip
    } else
      B.forEach((list, k) => {
        const { image, wide } = painter.stamp(k)
        for (const p of list) cx.drawImage(image, p.x - wide / 2, p.y - wide / 2, wide, wide)
      })
    cx.globalAlpha = appear
    if (state === 'face') {
      const e = calm.on ? 1 : Math.min(1, (spin - openAt) / 0.3)
      for (let i = 0; i < 6; i++) {
        if (spin - openT < 0.5 + i * 0.07) continue
        let [x, y, z] = orbit((i * TAU) / 6 + spin * 0.12)
        if (z < 0 && Math.hypot((x - W / 2) / (92 * S()), (y - H / 2 + 14 * S()) / (128 * S())) < 1) continue
        const o = from[i]
        if (o && e < 1) {
          x = o[0] + (x - o[0]) * e
          y = o[1] + (y - o[1]) * e
        }
        cx.fillStyle = teal
        cx.beginPath()
        cx.arc(x, y, 5 + z * 1.6 + (o ? (1 - e) * 8 : 0), 0, TAU)
        cx.fill()
      }
    } else
      for (const p of [...N].sort((a, b) => a.z - b.z)) {
        cx.globalAlpha = Math.min(1, p.u * 3)
        state === 'agents' ? logo(p) : ball(p)
      }
    cx.globalAlpha = 1
  }
  function frame(t) {
    raf = 0
    if (document.hidden || !seen) return
    const ms = t - last
    last = t
    const dt = Math.min(0.034, ms / 1000 || 0.016)
    if (ms < 200) {
      frames++
      if (ms > 24) slow++
      if (frames === 60) {
        if (slow > 20 && use > 1800) use = Math.round(use * 0.7)
        frames = slow = 0
      }
    } // fewer dots on a slow phone
    run(dt)
    draw()
    raf = requestAnimationFrame(frame)
  }
  function wake() {
    if (!W) return
    if (calm.on) {
      cancelAnimationFrame(raf)
      raf = 0
      yaw = ty
      pitch = 0
      appear = 1
      run(0, true)
      draw()
    } else if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  function size() {
    const w = scene.clientWidth,
      h = scene.clientHeight
    if (!w || (w === W && h === H)) return
    const moving = W > 0 && !calm.on
    const dx = (w - W) / 2,
      dy = (h - H) / 2
    W = w
    H = h
    Q = Math.min(devicePixelRatio || 1, 2)
    cv.width = W * Q
    cv.height = H * Q
    cx.setTransform(Q, 0, 0, Q, 0, 0)
    view()
    if (moving) {
      // Keep the dots where they are on the screen, and let them glide to their new places.
      for (const p of P) {
        p.x += dx
        p.y += dy
      }
      from = from.map(([x, y]) => [x + dx, y + dy])
      if (state !== 'face') nodes()
      draw()
    } else run(0, true)
    wake()
  }
  // App opening: the robot builds from the neck up, the orbit draws itself, then the eyes open. A tap skips it.
  function open() {
    go('face')
    appear = 1
    if (calm.on) {
      fade(hero)
      return
    }
    openT = spin
    for (const p of P) {
      const a = rnd(0, TAU),
        q = rnd(80, 240)
      p.x = W / 2 + Math.cos(a) * q
      p.y = H / 2 + Math.sin(a) * q
      p.vx = p.vy = p.l = 0
      p.wait = p.i < HEAD ? 0.03 + ((p.y3 + 1.2) / 2.2) * 0.36 : 0.4 + (p.a / TAU) * 0.3
    }
    wake()
  }
  function skip() {
    if (spin - openT > 1.2) return
    openT = -9
    run(0, true)
    draw()
  }
  listen(window, 'pointerdown', skip, { capture: true })
  function colours() {
    ;({ ink, paper, teal, dark } = readColours())
    painter.colours(ink, teal)
    wake()
  }

  /* ---------- Orbit: dots open into agents, agents open into smaller dots ---------- */
  function go(next, name) {
    const old = state,
      was = N
    from =
      next === 'agents' && old === 'face'
        ? Array.from({ length: 6 }, (_, i) => orbit((i * TAU) / 6 + spin * 0.12))
        : next === 'face'
          ? was.map((p) => [p.x, p.y])
          : []
    openAt = spin
    ang = angV = turnV = nod = 0
    turn = 0
    drag = null
    state = next
    agent = name || null
    hero.classList.toggle('open', next !== 'face')
    hero.classList.toggle('tool', next === 'tools')
    if (next === 'tools') {
      icon = iconPoints(name)
      label.textContent = name
      sets.tools.innerHTML = AGENTS[name].tools
        .map((t) => `<button><i></i><span>${t}</span></button>`)
        .join('')
    }
    if (next !== 'face') nodes()
    sets.agents.classList.toggle('on', next === 'agents')
    sets.tools.classList.toggle('on', next === 'tools')
    if (next === 'agents' && old === 'face' && !told) {
      told = true
      onHint()
    }
    roll = rollV = 0
    const l = next === 'face' ? 'Open agents' : next === 'agents' ? 'Close' : 'Back to all agents'
    button.lastElementChild.textContent = l
    core.setAttribute('aria-label', l)
    ptr = null
    ty = -0.36
    tp = 0
    wake()
  }
  let told = false
  listen(scene, 'pointerdown', (e) => {
    moved = false
    if (e.isPrimary && !e.target.closest('.open-agents'))
      drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp }
  })
  listen(window, 'pointermove', (e) => {
    if (!drag || !e.isPrimary) return
    if (!moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return
    moved = true
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y,
      dt = Math.max(8, e.timeStamp - drag.t) / 1000
    drag.x = e.clientX
    drag.y = e.clientY
    drag.t = e.timeStamp
    if (state === 'face') {
      roll += dx * 0.013
      rollV = Math.max(-11, Math.min(11, rollV * 0.5 + ((dx * 0.013) / dt) * 0.5))
      wake()
      return
    }
    ang -= dx / 120
    turn += dx * 0.016
    nod = Math.max(-1, Math.min(1, nod - dy * 0.012))
    tilt = Math.max(-0.72, Math.min(0.72, tilt - dy * 0.007))
    angV = Math.max(-7, Math.min(7, angV * 0.6 - (dx / 120 / dt) * 0.4))
    turnV = Math.max(-14, Math.min(14, turnV * 0.6 + ((dx * 0.016) / dt) * 0.4))
    wake()
  })
  function drop() {
    if (drag) {
      drag = null
      if (calm.on) {
        const s = TAU / count()
        ang = Math.round(ang / s) * s
        turn = nod = roll = 0
        tilt = REST
        wake()
      }
    }
  }
  listen(window, 'pointerup', drop)
  listen(window, 'pointercancel', drop)
  listen(
    scene,
    'click',
    (e) => {
      if (moved) {
        e.stopPropagation()
        e.preventDefault()
        moved = false
      }
    },
    { capture: true },
  )
  listen(window, 'keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (d && state !== 'face') {
      const s = TAU / count()
      ang = Math.round(ang / s - d) * s
      turn += calm.on ? 0 : d * 0.9
      wake()
    }
  })
  const toggle = () => (state === 'tools' ? onBack() : go(state === 'agents' ? 'face' : 'agents'))
  button.onclick = core.onclick = toggle
  sets.agents.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) onAgent(b.dataset.a)
  }
  sets.tools.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) onTool(agent, b.textContent)
  }
  listen(window, 'keydown', (e) => {
    if (e.key === 'Escape' && state !== 'face' && seen && !document.querySelector('dialog[open]')) toggle()
  })

  function touch(x, y) {
    if (calm.on || !seen) return
    const r = cv.getBoundingClientRect()
    x -= r.left
    y -= r.top
    if (x < 0 || y < -20 || x > W || y > H) return leave()
    ptr = { x, y }
    ty = Math.max(-0.85, Math.min(0.85, ((x - W / 2) / (W / 2)) * 0.85))
    tp = Math.max(-0.3, Math.min(0.3, ((H * 0.45 - y) / H) * 0.6))
  }
  function leave() {
    ptr = null
    ty = -0.36
    tp = 0
  }
  listen(window, 'pointermove', (e) => e.pointerType === 'mouse' && touch(e.clientX, e.clientY))
  listen(document.documentElement, 'mouseleave', leave)
  for (const n of ['touchstart', 'touchmove'])
    listen(window, n, (e) => touch(e.touches[0].clientX, e.touches[0].clientY), { passive: true })
  for (const n of ['touchend', 'touchcancel']) listen(window, n, leave, { passive: true })

  // Finishing a task: one burst, the dots make a tick, then the robot smiles.
  function celebrate() {
    iconPoints('tick', TICK)
    go('face')
    glad = spin + 2
    if (calm.on) {
      fade(hero)
      return
    }
    tickT = spin
    for (const p of P) {
      const dx = p.x - W / 2,
        dy = p.y - H / 2,
        d = Math.hypot(dx, dy) || 1,
        v = rnd(300, 2300)
      p.vx += (dx / d) * v + rnd(-200, 200)
      p.vy += (dy / d) * v + rnd(-200, 200)
    }
    wake()
  }
  function calmDown() {
    tickT = glad = -9
    wake()
  }

  const dropColours = onColours(colours)
  const dropCalm = calm.onChange(wake)
  colours()
  size()
  go('face')
  const sizes = new ResizeObserver(size)
  sizes.observe(scene)
  const sight = new IntersectionObserver((e) => {
    seen = e[0].isIntersecting
    if (seen) wake()
  })
  sight.observe(scene)
  listen(document, 'visibilitychange', wake)

  return {
    // Shows an agent's small dots, or goes back to all agents when that agent is closed.
    show(name) {
      if (name && (state !== 'tools' || agent !== name)) go('tools', name)
      if (!name && state === 'tools') go('agents')
    },
    open,
    celebrate,
    calmDown,
    destroy() {
      stop.abort()
      cancelAnimationFrame(raf)
      W = 0
      timers.forEach(clearTimeout)
      sizes.disconnect()
      sight.disconnect()
      dropColours()
      dropCalm()
      hero.innerHTML = ''
    },
  }
}
