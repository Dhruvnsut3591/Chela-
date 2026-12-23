// Paints the dots. The graphics chip (WebGL) draws all of them in one go, which keeps it smooth.
// If a phone cannot do that, the scene draws them one by one with ready-made stamps instead.
const VERTEX = `
attribute vec2 p; attribute vec3 q; uniform vec3 r; varying vec2 v; varying float d;
void main() {
  gl_Position = vec4(p.x / r.x * 2. - 1., 1. - p.y / r.y * 2., 0., 1.);
  d = q.x * r.z; gl_PointSize = d + 2.; v = q.yz;
}`
const FRAGMENT = `
precision mediump float; varying vec2 v; varying float d; uniform vec3 a; uniform vec3 b;
void main() {
  float e = length(gl_PointCoord - .5) * (d + 2.);
  float o = clamp(d * .5 + .5 - e, 0., 1.) * v.x;
  gl_FragColor = vec4(mix(a, b, v.y) * o, o);
}`

const rgb = (colour) => (colour.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map((x) => x / 255)

function setUp(canvas, bytes) {
  const g = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  })
  if (!g) return null
  const program = g.createProgram()
  for (const [type, text] of [
    [g.VERTEX_SHADER, VERTEX],
    [g.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = g.createShader(type)
    g.shaderSource(shader, text)
    g.compileShader(shader)
    g.attachShader(program, shader)
  }
  g.linkProgram(program)
  if (!g.getProgramParameter(program, g.LINK_STATUS)) return null
  g.useProgram(program)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, bytes, g.DYNAMIC_DRAW)
  const place = g.getAttribLocation(program, 'p')
  const style = g.getAttribLocation(program, 'q')
  g.enableVertexAttribArray(place)
  g.enableVertexAttribArray(style)
  g.vertexAttribPointer(place, 2, g.FLOAT, false, 20, 0)
  g.vertexAttribPointer(style, 3, g.FLOAT, false, 20, 8)
  g.enable(g.BLEND)
  g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
  const spot = (name) => g.getUniformLocation(program, name)
  return { g, size: spot('r'), ink: spot('a'), teal: spot('b') }
}

export function makePainter(canvas, most) {
  const data = new Float32Array(most * 5)
  let used = 0
  let ink = '#fff'
  let teal = '#0ff'
  let stamps = null
  let gpu = null
  try {
    gpu = setUp(canvas, data.byteLength)
  } catch {
    gpu = null
  }
  canvas.addEventListener('webglcontextlost', () => {
    gpu = null
    canvas.style.display = 'none'
  })

  function makeStamps() {
    const q = Math.min(devicePixelRatio || 1, 2)
    return [ink, teal].flatMap((colour) =>
      Array.from({ length: 9 }, (_, k) => {
        const d = 1.5 + k * 0.13
        const n = Math.ceil(d * q) + 2
        const image = document.createElement('canvas')
        image.width = image.height = n
        const x = image.getContext('2d')
        x.globalAlpha = (k + 1) / 9
        x.fillStyle = colour
        x.beginPath()
        x.arc(n / 2, n / 2, (d * q) / 2, 0, Math.PI * 2)
        x.fill()
        return { image, wide: n / q }
      }),
    )
  }

  return {
    clear: () => (used = 0),
    colours(newInk, newTeal) {
      ink = newInk
      teal = newTeal
      stamps = null
    },
    stamp: (k) => (stamps ||= makeStamps())[k],
    add(x, y, light, isTeal) {
      if (!gpu) return false
      const o = used++ * 5
      data[o] = x
      data[o + 1] = y
      data[o + 2] = 1.35 + light * 1.3
      data[o + 3] = light
      data[o + 4] = isTeal
      return true
    },
    paint(like, w, h, q) {
      if (!gpu) return false
      const { g } = gpu
      if (canvas.width !== like.width || canvas.height !== like.height) {
        canvas.width = like.width
        canvas.height = like.height
      }
      g.viewport(0, 0, canvas.width, canvas.height)
      g.uniform3f(gpu.size, w, h, q)
      g.uniform3f(gpu.ink, ...rgb(ink))
      g.uniform3f(gpu.teal, ...rgb(teal))
      g.clearColor(0, 0, 0, 0)
      g.clear(g.COLOR_BUFFER_BIT)
      g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, used * 5))
      g.drawArrays(g.POINTS, 0, used)
      return true
    },
  }
}
