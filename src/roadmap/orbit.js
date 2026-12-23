// The Roadmaps page: every roadmap is a thick dotted logo in one orbit, and a dotted line joins them all.
// Nothing sits in the middle. "New" is one of the spots, at the bottom, near your thumb.
import { clamp, ease, makeStage } from '../dots/stage.js'
import { calm } from '../motion/calm.js'
import { MOTION } from '../motion/timings.js'
import { LOGOS_3D, MOST } from './shapes.js'
import { makeSheet, TILES } from './sheet.js'

const TAU = Math.PI * 2
const BOTTOM = Math.PI / 2
const REST = 0.42 // how far the orbit leans back
const MELT = TILES - 1 // the tile a logo is changing into
const smooth = (t) => t * t * (3 - 2 * t)
const pop = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
export const NEW = 'new'

function makeOrbit() {
  const sheet = makeSheet()
  // One for each spot: { id, logo, label, tile, a: its angle, size: 0 to 1, leaving, fly }
  let spots = []
  let crowd = 0 // how many there are: more of them means shorter names
  let onTap = () => {}
  let where = [] // the same spots on the screen, after the last drawing
  let melt = null // { spot, start }
  let link = null // the line of a new roadmap: { spot, start }
  let glad = -1e4
  let near = null // the spot that came forward, and the panel below it
  let panel = null
  let close = 0 // 0 the whole orbit, 1 one logo in front
  let middle = 1 // 0 when there is only "New", which then sits in the centre
  let [ang, angV, tilt, turn, turnV, nod, clock] = [0, 0, REST, 0, 0, 0, 0]

  const lines = document.createElement('canvas')
  lines.className = 'stage'
  lines.setAttribute('aria-hidden', 'true')
  const pen = lines.getContext('2d')
  const nodes = new Float32Array(MOST * 4)
  const turns = new Float32Array(MOST * 3)

  const living = () => spots.filter((s) => !s.leaving)

  // The sizes of the orbit for this screen and this many logos, in pixels.
  function plan(w, h, n) {
    const words = n > 6 ? 36 : 40 // room for the name under a logo
    const r = clamp(440 / (n + 2.6), 30, Math.min(92, w * 0.24, h * 0.17))
    const wide = Math.min(w / 2 - Math.max(r, 38) - 8, 190)
    const tall = Math.min((h - words) / 2 - r * 1.12 - 6, wide * (n > 7 ? 2 : 1.7))
    return { r, words, wide, tall, x: w / 2, y: (h - words) / 2 }
  }
  // Logos sit a little further apart at the top and the bottom, where names are side by side.
  const spaced = (a) => a - 0.1 * Math.sin(2 * a)
  function place(a, size) {
    const b = spaced(a + ang)
    const z = Math.sin(b) * Math.sin(tilt)
    return {
      x: size.x + Math.cos(b) * size.wide * middle,
      y: size.y + ((Math.sin(b) * Math.cos(tilt)) / Math.cos(REST)) * size.tall * middle,
      z,
    }
  }

  function settle(dt, n, held) {
    if (held) return
    const k = Math.min(1, dt * 7)
    const step = TAU / n
    ang += angV * dt
    angV *= Math.exp(-4 * dt)
    const goal = Math.round((ang + angV * 0.25) / step) * step
    ang += (goal - ang) * k * Math.max(0, 1 - Math.abs(angV) / 2)
    turn += turnV * dt
    turnV *= Math.exp(-3 * dt)
    turn += (Math.round(turn / TAU) * TAU - turn) * k * 0.7 * Math.max(0, 1 - Math.abs(turnV) / 4)
    nod -= nod * k
    tilt += (REST - tilt) * k * 0.7
    if (calm.on) [ang, angV, turn, turnV, nod, tilt] = [goal, 0, 0, 0, 0, REST]
  }

  function draw({ now, dt, w, h, held, colours }) {
    clock += calm.on ? 0 : dt
    const count = living().length
    settle(dt, count, held)
    close = calm.on ? (near ? 1 : 0) : ease(close, near ? 1 : 0, dt, 9)
    if (close < 0.002 && !near) close = 0
    middle = calm.on ? Number(count > 1) : ease(middle, count > 1 ? 1 : 0, dt, 7)
    const size = plan(w, h, count)

    // Every spot moves smoothly to its own angle, so the others make room for a new one.
    living().forEach((s, i) => {
      const goal = BOTTOM + (i * TAU) / count
      s.a = calm.on || s.a == null ? goal : ease(s.a, goal, dt, 6)
      const late = s.born && now < s.born
      s.size = calm.on ? 1 : late ? 0 : Math.min(1, s.size + dt * 3.4)
    })
    for (const s of spots) if (s.leaving) s.size = calm.on ? 0 : s.size - dt * 4
    spots = spots.filter((s) => !s.leaving || s.size > 0)
    if (melt && (calm.on || now - melt.start > MOTION.melt)) endMelt()

    // The logo that came forward goes to the free space above its panel.
    const front = spots.find((s) => s.id === (near || panel?.last))
    let camera = null
    if (front && close > 0) {
      const top = panel?.el?.isConnected
        ? panel.el.getBoundingClientRect().top - lines.getBoundingClientRect().top
        : panel?.top || h * 0.5
      if (panel) panel.top = top
      const free = clamp(top, 90, h)
      const p = place(front.a, size)
      const big = clamp(free * 0.36, 34, Math.min(100, w * 0.27))
      camera = { p, k: big / (size.r * (front.id === NEW ? 0.8 : 1)), x: w / 2, y: free / 2 }
    }

    const side = count % 2 ? size.wide * Math.cos(spaced(-BOTTOM + Math.PI / count)) : w
    where = spots.slice(0, MOST).map((s, i) => {
      let { x, y, z } = place(s.a, size)
      let r = size.r * (s.id === NEW ? 0.8 : 1) * (1 + 0.16 * z)
      r *= s.leaving ? Math.max(0, s.size) : pop(s.size)
      if (s.fly) {
        // Out of the "New" spot, in a curve, a bit bigger on the way.
        const t = calm.on ? 1 : clamp((now - s.fly.start) / (MOTION.join * 0.72), 0, 1)
        const from = place(BOTTOM + TAU, size)
        const k = smooth(t)
        const up = Math.sin(Math.PI * t)
        x = from.x + (x - from.x) * k + (size.x - x) * 0.55 * up
        y = from.y + (y - from.y) * k - size.r * 0.5 * up
        r *= 1 + 0.45 * up
        if (t === 1) {
          s.fly = null
          if (link?.spot === s) link.start = now
        }
      }
      // The middle of its name, without the camera. Two long names side by side at the top move apart.
      const b = spaced(s.a + ang)
      const aside = Math.max(0, (s.half || 0) + 2 - side) * clamp(-Math.sin(b) * 1.35, 0, 1)
      const free = { x, name: x + clamp(Math.cos(b) * 4, -1, 1) * aside }
      if (camera) {
        const { p, k } = camera
        x += (camera.x + (x - p.x) * k - x) * close
        y += (camera.y + (y - p.y) * k - y) * close
        // The one in front grows, and the others step back.
        r *= s === front ? 1 + (k - 1) * close : 1 - close
      }
      return { s, i, x, y, r, z, free }
    })
    for (const p of where) {
      const { s, i, x, y, r } = p
      const happy = s === front ? clamp((now - glad) / 800, 0, 1) : 1
      nodes.set([x, y, r, s.tile], i * 4)
      turns.set(
        [
          turn + (calm.on ? -0.32 : Math.sin(clock * 0.9 + i * 1.05) * 0.42) + TAU * (1 - (1 - happy) ** 3),
          nod + 0.12 + (calm.on ? 0 : Math.cos(clock * 0.75 + i * 1.3) * 0.12),
          s.id === NEW ? 1 : 0,
        ],
        i * 3,
      )
      name(p, w, dt)
    }
    for (let i = where.length; i < MOST; i++) nodes[i * 4 + 2] = 0

    const linking = drawLines(w, h, now, size, camera, colours)
    if (stage.flat) where.forEach((p) => plain(p, colours))
    return {
      cell: count > 6 ? 2.7 : 3.2,
      sheet,
      roughest: 1.25, // logos need their small dots, and this scene is light
      busy: Boolean(linking || melt || where.some((p) => p.s.fly || p.s.size < 1)),
      values: {
        uNodes4: nodes,
        uTurns3: turns,
        uMelt: [
          melt ? where.findIndex((p) => p.s === melt.spot) : -1,
          MELT,
          melt ? clamp((now - melt.start) / MOTION.melt, 0, 1) : 0,
        ],
        uScreen: [w, h],
      },
    }
  }

  // The name under a logo is a real button, for screen readers and keyboards. Fingers touch the picture.
  function name({ s, x, y, r, free }, w, dt) {
    const { label } = s
    if (!label) return
    s.half ||= label.offsetWidth / 2
    // How far the name is from the middle of its logo.
    s.off = clamp(free.name, s.half + 2, w - s.half - 2) - free.x
    const left = x + s.off - s.half
    const goal = s.fly ? 0 : clamp(s.size * 1.6 - 0.6, 0, 1) * Math.max(0, 1 - close * 1.6)
    s.ink = calm.on ? goal : ease(s.ink || 0, goal, dt, 14)
    label.style.transform = `translate(${left.toFixed(1)}px, ${(y + r * 0.98 + 2 - 48).toFixed(1)}px)`
    label.style.opacity = s.ink.toFixed(2)
  }

  // The lines: true round dots from each logo to the next. A line bends inwards, around the names.
  function drawLines(w, h, now, size, camera, { ink, teal }) {
    const q = Math.min(devicePixelRatio || 1, 2)
    if (lines.width !== Math.round(w * q) || lines.height !== Math.round(h * q)) {
      lines.width = Math.round(w * q)
      lines.height = Math.round(h * q)
    }
    pen.setTransform(q, 0, 0, q, 0, 0)
    pen.clearRect(0, 0, w, h)
    const zoom = camera ? 1 + (camera.k - 1) * close : 1
    // A point of the orbit. far: 1 is on it, more is outside. Then pushed by dx and dy.
    function point(a, far, dx = 0, dy = 0) {
      const b = spaced(a + ang)
      const z = Math.sin(b) * Math.sin(tilt)
      let x = size.x + Math.cos(b) * size.wide * far + dx
      let y = size.y + ((Math.sin(b) * Math.cos(tilt)) / Math.cos(REST)) * size.tall * far + dy
      if (camera) {
        x += (camera.x + (x - camera.p.x) * camera.k - x) * close
        y += (camera.y + (y - camera.p.y) * camera.k - y) * close
      }
      return [x, y, z]
    }
    // Dots leave room for the logos and the names.
    function dot([x, y, z], r, alpha) {
      if (x < -4 || y < -4 || x > w + 4 || y > h + 4) return
      for (const p of where) {
        const [dx, dy] = [x - p.x, y - p.y]
        if (dx * dx + dy * dy < (p.r * 0.98 + 3) ** 2) return
        const { half = 0, off = 0, ink } = p.s
        if (ink > 0.3 && Math.abs(dx - off) < half + 3 && dy > 0 && dy < p.r * 0.98 + 28) return
      }
      pen.globalAlpha = clamp(alpha * (1 + z * 0.7), 0, 1)
      pen.beginPath()
      pen.arc(x, y, r * (1 + z * 0.4) * Math.sqrt(zoom), 0, TAU)
      pen.fill()
    }

    // The line of a new roadmap grows out of its logo, towards "New".
    let grown = 1
    if (link) {
      grown = link.spot.fly ? 0 : clamp((now - link.start) / (MOTION.join * 0.5), 0, 1)
      if (calm.on || grown === 1 || link.spot.leaving) link = null
    }
    const all = where.filter((p) => !p.s.leaving)
    const bend = clamp((all.length - 2) / 2, 0, 1)
    const room = ({ half = 0, off = 0 }) => half + Math.abs(off) + 17
    all.forEach(({ s }, i) => {
      const next = all[i + 1]?.s
      const to = next ? next.a : BOTTOM + TAU
      // Names sit under logos. So a line that goes down bends inwards, and a line that goes across bends up.
      const b = spaced((s.a + to) / 2 + ang)
      const [c, d] = [Math.cos(b) * size.wide, Math.sin(b) * size.tall]
      const down = (d * d) / (c * c + d * d || 1)
      const upper = clamp(0.5 + Math.cos(b) * 2, 0, 1) // which of the two logos is the upper one
      const need = room(s) * upper + room(next || all[0].s) * (1 - upper)
      const push = [-Math.sign(c) * Math.min(1, Math.abs(Math.cos(b)) * 2.5) * need * (1 - down), -24 * down]
      const at = (t) => {
        const k = bend * Math.sin(Math.PI * t)
        return point(s.a + (to - s.a) * t, 1, push[0] * k, push[1] * k)
      }
      // The dots of one line all have the same space between them.
      const path = Array.from({ length: 33 }, (_, k) => at(k / 32))
      const long = [0]
      for (let k = 1; k < 33; k++)
        long.push(long[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]))
      const many = Math.max(2, Math.round(long[32] / 7.6))
      const shown = link?.spot === s ? grown : 1
      pen.fillStyle = teal
      for (let n = 0, k = 1; n < many * shown; n++) {
        const far = (n / many) * long[32]
        while (k < 32 && long[k] < far) k++
        const t = (far - long[k - 1]) / (long[k] - long[k - 1] || 1)
        dot(
          path[k].map((v, e) => path[k - 1][e] + (v - path[k - 1][e]) * t),
          2.1,
          1,
        )
      }
      // A light runs along each line, from one roadmap to the next.
      pen.fillStyle = ink
      if (!calm.on && all.length > 1 && shown === 1) dot(at((clock * 0.32 + i * 0.37) % 1), 3.7, 1)
    })
    pen.fillStyle = ink
    for (let i = 0; i < 72; i++) dot(point((i / 72) * TAU + clock * 0.05, 1.24), 1.1, 0.32)
    pen.globalAlpha = 1
    return Boolean(link)
  }

  // A phone without 3D still gets flat logos.
  function plain({ s, x, y, r }, { ink, teal }) {
    pen.save()
    pen.translate(x, y)
    pen.scale(r / 13.7, r / 13.7)
    pen.fillStyle = pen.strokeStyle = s.id === NEW ? teal : ink
    pen.lineCap = pen.lineJoin = 'round'
    if (s.logo.letter) {
      pen.font = '600 24px Geist, sans-serif'
      pen.textAlign = 'center'
      pen.fillText(s.logo.letter, 0, 8.5)
    } else pen.translate(-12, -12)
    if (s.logo.fill) pen.fill(new Path2D(s.logo.fill), 'evenodd')
    pen.lineWidth = s.logo.wide || 0
    if (s.logo.line) pen.stroke(new Path2D(s.logo.line))
    pen.restore()
  }

  function endMelt() {
    sheet.put(melt.spot.tile, melt.spot.logo)
    melt = null
  }
  function change(spot, logo) {
    const same = spot.logo.id === logo.id && spot.logo.letter === logo.letter
    if (same) return
    if (melt) endMelt()
    spot.logo = logo
    if (calm.on || spot.size === 0) return sheet.put(spot.tile, logo)
    sheet.put(MELT, logo)
    melt = { spot, start: performance.now() }
  }

  const grows = new ResizeObserver(() => stage.wake())
  const stage = makeStage(LOGOS_3D, {
    draw,
    onDrag({ dx, dy }) {
      ang -= dx / 120
      turn += dx * 0.016
      nod = clamp(nod - dy * 0.012, -1, 1)
      tilt = clamp(tilt - dy * 0.007, -0.6, 0.75)
    },
    onDrop({ vx }) {
      angV = clamp(-vx / 120, -7, 7)
      turnV = clamp(vx * 0.016, -14, 14)
    },
    onTap({ x, y }) {
      let best = null
      for (const p of where) {
        const { half = 0, leaving } = p.s
        if (leaving) continue
        const inName = Math.abs(x - p.x) < Math.max(half, 24) && y > p.y && y < p.y + p.r + 44
        const far = Math.hypot(x - p.x, y - p.y) / Math.max(p.r, 28)
        if ((inName || far < 1.25) && (!best || far < best.far)) best = { far, id: p.s.id }
      }
      if (best) onTap(best.id)
    },
  })

  return {
    // list: [{ id, logo, label }] with "New" first. Newcomers fly in, missing ones shrink away.
    set(list, tapped) {
      onTap = tapped
      const now = performance.now()
      const fresh = !spots.length || !lines.isConnected
      const old = new Map(living().map((s) => [s.id, s]))
      const next = list.slice(0, MOST - 1).map((item, i) => {
        const spot = old.get(item.id)
        if (spot) {
          old.delete(item.id)
          if (spot.label !== item.label) Object.assign(spot, { label: item.label, half: 0 })
          return Object.assign(spot, { next: item.logo })
        }
        return { ...item, next: null, a: null, size: 0, tile: -1, last: i === list.length - 1 }
      })
      const gone = [...old.values()].map((s) => Object.assign(s, { leaving: true, label: null }))
      const used = new Set([...next, ...gone].map((s) => s.tile))
      for (const s of next) {
        if (s.tile >= 0) continue
        const free = Array.from({ length: MELT }, (_, i) => i).find((i) => !used.has(i))
        s.tile = free ?? gone.pop()?.tile ?? 0
        used.add(s.tile)
        sheet.put(s.tile, s.logo)
        if (fresh) s.size = calm.on ? 1 : 0
        else if (s.id !== NEW) {
          s.size = 1
          s.fly = { start: now }
          if (s.last) link = { spot: s, start: now }
          // "New" comes back with a plus, a moment after the new logo left it.
          const plus = next.find((p) => p.id === NEW)
          if (plus && s.last && !calm.on) {
            if (melt?.spot === plus) endMelt()
            Object.assign(plus, { size: 0, born: now + MOTION.join * 0.45, logo: plus.next })
            sheet.put(plus.tile, plus.next)
          }
        }
      }
      for (const s of next) {
        if (s.next) change(s, s.next)
        s.next = null
      }
      if (crowd !== next.length) next.forEach((s) => (s.half = 0))
      crowd = next.length
      spots = [...next, ...gone]
      stage.wake()
    },
    // Brings one logo forward, above the panel el. With no id, the whole orbit comes back.
    show(id, el) {
      grows.disconnect()
      if (id) {
        panel = { el, last: id, top: panel?.top }
        grows.observe(el)
      }
      near = id
      stage.wake()
    },
    // The logo in front turns around once: a day is done.
    cheer() {
      if (!calm.on) glad = performance.now()
      stage.wake()
    },
    // Where a logo is on the screen, for the logo that flies between two pages.
    rect(id) {
      const [w, h] = [lines.clientWidth, lines.clientHeight]
      const box = lines.getBoundingClientRect()
      const at = where.find((p) => p.s.id === id)
      if (!w || !h || !at) return null
      return { left: box.left + at.x - at.r, top: box.top + at.y - at.r, width: at.r * 2, height: at.r * 2 }
    },
    mount(host) {
      const leave = stage.mount(host)
      host.prepend(lines)
      return () => {
        if (melt) endMelt()
        for (const s of spots) Object.assign(s, { label: null, half: 0, fly: null })
        near = link = null
        close = 0
        leave()
        lines.remove()
      }
    },
  }
}

let orbit = null
export const getOrbit = () => (orbit ||= makeOrbit())
