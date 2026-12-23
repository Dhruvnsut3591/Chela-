// Draws a real 3D scene in dots. For every dot, one ray of light is sent into the scene. How bright the
// ray's answer is decides how big the dot is. This is light work for a phone, because there are few dots.
const QUAD = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'
const DOTS = `
precision highp float;
uniform sampler2D t; uniform vec2 grid; uniform float cell; uniform vec3 ink; uniform vec3 teal; uniform float fine;
float order(vec2 p) { // even spread of thresholds, 4 by 4
  p = mod(p, 4.); vec2 q = mod(p, 2.), r = floor(p / 2.);
  float a = q.x * 2. + q.y * 3. - 4. * q.x * q.y, b = r.x * 2. + r.y * 3. - 4. * r.x * r.y;
  return (a * 4. + b + .5) / 16.;
}
void main() {
  vec2 id = floor(gl_FragCoord.xy / cell), p = (fract(gl_FragCoord.xy / cell) - .5) * cell;
  vec4 v = texture2D(t, (id + .5) / grid);
  float r = fine > .5 ? (v.r > order(id) ? .40 : 0.) : .56 * sqrt(v.r) * step(.02, v.r);
  float o = clamp(r * cell - length(p) + .5, 0., 1.) * step(.001, r);
  gl_FragColor = vec4(mix(ink, teal, v.g) * o, o);
}`

export function makeHalftone(canvas, scene) {
  const g = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false })
  if (!g) return null
  const program = (text) => {
    const p = g.createProgram()
    for (const [type, code] of [[g.VERTEX_SHADER, QUAD], [g.FRAGMENT_SHADER, text]]) {
      const s = g.createShader(type)
      g.shaderSource(s, code)
      g.compileShader(s)
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s))
      g.attachShader(p, s)
    }
    g.bindAttribLocation(p, 0, 'a')
    g.linkProgram(p)
    const spots = {}
    return { p, at: (n) => (n in spots ? spots[n] : (spots[n] = g.getUniformLocation(p, n))) }
  }
  const world = program(scene)
  const dots = program(DOTS)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
  g.enableVertexAttribArray(0)
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
  const picture = g.createTexture()
  const target = g.createFramebuffer()
  let grid = [0, 0]
  const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map((x) => x / 255)

  return {
    draw({ cell, fine, ink, teal, values }) {
      const q = Math.min(devicePixelRatio || 1, 2)
      const w = Math.round(canvas.clientWidth * q)
      const h = Math.round(canvas.clientHeight * q)
      if (!w || !h) return
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
      const size = [Math.ceil(w / (cell * q)), Math.ceil(h / (cell * q))]
      g.bindTexture(g.TEXTURE_2D, picture)
      if (size[0] !== grid[0] || size[1] !== grid[1]) {
        grid = size
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, ...grid, 0, g.RGBA, g.UNSIGNED_BYTE, null)
        for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST)
        for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE)
        g.bindFramebuffer(g.FRAMEBUFFER, target)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, picture, 0)
      }
      g.bindFramebuffer(g.FRAMEBUFFER, target)
      g.viewport(0, 0, ...grid)
      g.useProgram(world.p)
      g.uniform2f(world.at('uSize'), w / (cell * q), h / (cell * q))
      for (const [name, v] of Object.entries(values)) {
        const at = world.at(name)
        if (typeof v === 'number') g.uniform1f(at, v)
        else if (v.length === 9 && name.startsWith('m')) g.uniformMatrix3fv(at, false, v)
        else if (/s[34]$/.test(name)) g[`uniform${name.at(-1)}fv`](at, v)
        else g[`uniform${v.length}fv`](at, v)
      }
      g.drawArrays(g.TRIANGLES, 0, 3)
      g.bindFramebuffer(g.FRAMEBUFFER, null)
      g.viewport(0, 0, w, h)
      g.useProgram(dots.p)
      g.uniform2f(dots.at('grid'), ...grid)
      g.uniform1f(dots.at('cell'), cell * q)
      g.uniform1f(dots.at('fine'), fine ? 1 : 0)
      g.uniform3f(dots.at('ink'), ...rgb(ink))
      g.uniform3f(dots.at('teal'), ...rgb(teal))
      g.drawArrays(g.TRIANGLES, 0, 3)
    },
  }
}

// A camera that looks from far away, so nothing is bent. yaw turns, pitch looks down.
export function camera(yaw, pitch) {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  const right = [cy, 0, -sy]
  const up = [-sy * sp, cp, -cy * sp]
  const dir = [-sy * cp, -sp, -cy * cp]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  return { matrix: [...right, ...up, ...dir], see: (p) => [dot(p, right), dot(p, up), dot(p, dir)] }
}
