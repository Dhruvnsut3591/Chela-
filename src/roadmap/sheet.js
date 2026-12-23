// One small picture that holds every logo of the orbit, 4 by 4. It does not keep colours but distances:
// how far each spot is from the edge of the logo. The 3D scene uses that to give a flat logo thickness,
// and to let one logo melt into another.
const TILE = 64
const SIDE = 4
export const TILES = SIDE * SIDE
const FAR = 1e9
const UNIT = 56 / 24 // a logo is 24 units wide, with a little room around it

const pad = document.createElement('canvas')
pad.width = pad.height = TILE
const x = pad.getContext('2d', { willReadFrequently: true })
const FONT = '600 40px Geist, sans-serif'

function paint(logo) {
  x.setTransform(1, 0, 0, 1, 0, 0)
  x.clearRect(0, 0, TILE, TILE)
  x.fillStyle = x.strokeStyle = '#fff'
  if (logo.letter) {
    // Any letter of any language, made to fit.
    x.font = FONT
    const m = x.measureText(logo.letter)
    const [w, h] = [
      m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
    ]
    const big = Math.min(48 / (w || 1), 48 / (h || 1))
    x.translate(TILE / 2, TILE / 2)
    x.scale(big, big)
    x.fillText(logo.letter, m.actualBoundingBoxLeft - w / 2, m.actualBoundingBoxAscent - h / 2)
    return
  }
  x.translate(TILE / 2, TILE / 2)
  x.scale(UNIT, UNIT)
  x.translate(-12, -12)
  if (logo.fill) x.fill(new Path2D(logo.fill), 'evenodd')
  if (logo.line) {
    x.lineCap = x.lineJoin = 'round'
    x.lineWidth = logo.wide
    x.stroke(new Path2D(logo.line))
  }
}

// The exact distance from every spot to the nearest marked spot, first down and then across.
function spread(grid) {
  const line = new Float64Array(TILE)
  const from = new Uint16Array(TILE)
  const edge = new Float64Array(TILE + 1)
  const run = (start, step) => {
    let k = 0
    edge[0] = -FAR
    edge[1] = FAR
    from[0] = 0
    for (let i = 0; i < TILE; i++) line[i] = grid[start + i * step]
    for (let i = 1; i < TILE; i++) {
      let s
      do {
        const j = from[k]
        s = (line[i] - line[j] + i * i - j * j) / (i - j) / 2
      } while (s <= edge[k] && --k > -1)
      from[++k] = i
      edge[k] = s
      edge[k + 1] = FAR
    }
    k = 0
    for (let i = 0; i < TILE; i++) {
      while (edge[k + 1] < i) k++
      grid[start + i * step] = line[from[k]] + (i - from[k]) ** 2
    }
  }
  for (let i = 0; i < TILE; i++) run(i, TILE)
  for (let i = 0; i < TILE; i++) run(i * TILE, 1)
}

export function makeSheet() {
  const sheet = { size: TILE * SIDE, data: new Uint8Array((TILE * SIDE) ** 2), version: 0, put }
  const made = Array(TILES).fill(null)

  function put(tile, logo) {
    if (made[tile] === logo) return
    made[tile] = logo
    paint(logo)
    const alpha = x.getImageData(0, 0, TILE, TILE).data
    const [out, inside] = [new Float64Array(TILE * TILE), new Float64Array(TILE * TILE)]
    for (let i = 0; i < out.length; i++) {
      const a = alpha[i * 4 + 3] / 255
      out[i] = a === 1 ? 0 : a === 0 ? FAR : Math.max(0, 0.5 - a) ** 2
      inside[i] = a === 1 ? FAR : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2
    }
    spread(out)
    spread(inside)
    const [left, top] = [(tile % SIDE) * TILE, Math.floor(tile / SIDE) * TILE]
    for (let i = 0; i < out.length; i++) {
      const far = Math.sqrt(out[i]) - Math.sqrt(inside[i])
      const row = top + Math.floor(i / TILE)
      sheet.data[row * sheet.size + left + (i % TILE)] = Math.max(0, Math.min(255, (far / 32 + 0.5) * 255))
    }
    sheet.version++
  }

  // Letters are drawn with our own font, which may arrive a moment later.
  document.fonts?.load(FONT, 'A').then(() =>
    made.forEach((logo, tile) => {
      if (!logo?.letter) return
      made[tile] = null
      put(tile, logo)
    }),
  )
  return sheet
}
