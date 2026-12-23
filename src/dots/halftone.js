// Draws a true 3D scene in dots. For every dot, one ray of light goes into the scene, and how bright
// the ray's answer is decides how big the dot is. There are few dots, so this is light work for a phone.
const QUAD = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'
const DOTS = `
precision highp float;
uniform sampler2D t; uniform vec2 grid; uniform float cell; uniform vec3 ink; uniform vec3 teal; uniform float show;
void main() {
  vec2 at = gl_FragCoord.xy / cell, id = floor(at);
  vec4 v = texture2D(t, (id + .5) / grid);
  if (v.r < .02) { gl_FragColor = vec4(0.); return; } // empty space costs nothing
  vec2 p = (at - id - .5) * cell;
  float r = .56 * sqrt(v.r);
  float o = clamp(r * cell - length(p) + .5, 0., 1.) * show;
  gl_FragColor = vec4(mix(ink, teal, v.g) * o, o);
}`

const rgb = (colour) => (colour.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map((x) => x / 255)

export function makeHalftone(canvas, scene) {
  const g = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false })
  if (!g) return null
  let world, dots, picture, target, later
  let sheet = null // a picture the scene may look things up in
  let sent = -1 // which version of it the chip already has
  let grid = [0, 0]
  let state = 'waiting' // waiting, ready or broken

  function program(text) {
    const p = g.createProgram()
    for (const [type, code] of [
      [g.VERTEX_SHADER, QUAD],
      [g.FRAGMENT_SHADER, text],
    ]) {
      const shader = g.createShader(type)
      g.shaderSource(shader, code)
      g.compileShader(shader)
      g.attachShader(p, shader)
    }
    g.bindAttribLocation(p, 0, 'a')
    g.linkProgram(p)
    const spots = {}
    return { p, at: (name) => (name in spots ? spots[name] : (spots[name] = g.getUniformLocation(p, name))) }
  }

  // The chip prepares the scene in the background, so the app does not freeze meanwhile.
  function prepare() {
    state = 'waiting'
    grid = [0, 0]
    sheet = null
    sent = -1
    later = g.getExtension('KHR_parallel_shader_compile')
    world = program(scene)
    dots = program(DOTS)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    g.enableVertexAttribArray(0)
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
    picture = g.createTexture()
    target = g.createFramebuffer()
  }
  prepare()

  function ready() {
    if (state === 'waiting') {
      const both = [world.p, dots.p]
      if (later && !both.every((p) => g.getProgramParameter(p, later.COMPLETION_STATUS_KHR))) return false
      state = both.every((p) => g.getProgramParameter(p, g.LINK_STATUS)) ? 'ready' : 'broken'
    }
    return state === 'ready'
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    state = 'lost'
  })
  canvas.addEventListener('webglcontextrestored', prepare)

  function send(name, v) {
    const at = world.at(name)
    if (typeof v === 'number') g.uniform1f(at, v)
    else if (name.startsWith('m')) g.uniformMatrix3fv(at, false, v)
    else if (/s3$/.test(name)) g.uniform3fv(at, v)
    else if (/s4$/.test(name)) g.uniform4fv(at, v)
    else g[`uniform${v.length}fv`](at, v)
  }

  // newSheet is { size, data, version }: one number for every spot.
  function sendSheet(newSheet) {
    g.activeTexture(g.TEXTURE1)
    if (sent !== newSheet.version) {
      sent = newSheet.version
      sheet ||= g.createTexture()
      g.bindTexture(g.TEXTURE_2D, sheet)
      const { size, data } = newSheet
      g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, size, size, 0, g.LUMINANCE, g.UNSIGNED_BYTE, data)
      for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR)
      for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE)
    }
    g.uniform1i(world.at('uSheet'), 1)
    g.activeTexture(g.TEXTURE0)
  }

  return {
    get waiting() {
      return state === 'waiting' || state === 'lost'
    },
    // Gives back true once something was drawn. w and h are the size on the screen.
    draw({ w, h, cell, ink, teal, show, values, sheet }) {
      if (!ready()) return false
      const q = Math.min(devicePixelRatio || 1, 2)
      const [W, H] = [Math.round(w * q), Math.round(h * q)]
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      const size = [Math.ceil(W / (cell * q)), Math.ceil(H / (cell * q))]
      g.bindTexture(g.TEXTURE_2D, picture)
      if (size[0] !== grid[0] || size[1] !== grid[1]) {
        grid = size
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, ...grid, 0, g.RGBA, g.UNSIGNED_BYTE, null)
        for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER])
          g.texParameteri(g.TEXTURE_2D, k, g.NEAREST)
        for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T])
          g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE)
        g.bindFramebuffer(g.FRAMEBUFFER, target)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, picture, 0)
      }
      // First the scene, one small square for each dot.
      g.bindFramebuffer(g.FRAMEBUFFER, target)
      g.viewport(0, 0, ...grid)
      g.useProgram(world.p)
      g.uniform2f(world.at('uSize'), w / cell, h / cell)
      for (const name in values) send(name, values[name])
      if (sheet) sendSheet(sheet)
      g.drawArrays(g.TRIANGLES, 0, 3)
      // Then the dots on the screen.
      g.bindFramebuffer(g.FRAMEBUFFER, null)
      g.viewport(0, 0, W, H)
      g.useProgram(dots.p)
      g.uniform2f(dots.at('grid'), ...grid)
      g.uniform1f(dots.at('cell'), cell * q)
      g.uniform1f(dots.at('show'), show)
      g.uniform3f(dots.at('ink'), ...rgb(ink))
      g.uniform3f(dots.at('teal'), ...rgb(teal))
      g.drawArrays(g.TRIANGLES, 0, 3)
      return true
    },
  }
}
