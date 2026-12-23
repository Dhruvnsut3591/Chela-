// Building blocks for the 3D scenes. This is GLSL, the language of the graphics chip.
export const SHAPES = `
precision highp float;
uniform vec2 uSize; uniform float uView; uniform vec3 uEye; uniform mat3 mCam; uniform float uNight;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float ell(vec3 p, vec3 r) { float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float cap(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float cyl(vec3 p, float r, float h) { vec2 q = vec2(length(p.xz) - r, abs(p.y) - h); return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - .015; }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
vec3 corner(int i) { return i == 0 ? vec3(1., -1., -1.) : i == 1 ? vec3(-1., -1., 1.) : i == 2 ? vec3(-1., 1., -1.) : vec3(1.); }
// Turns light on a shape into the size of a dot. By day, dark parts get the big dots, like ink on paper.
float soft(float light) { return uNight > .5 ? clamp(light, .035, 1.) : clamp(1.04 - light * 1.32, .06, 1.); }
float solid(float light) { return uNight > .5 ? clamp(light, .05, 1.) : clamp(1.02 - light * .86, .2, 1.); }
`

// A camera that looks from far away, so nothing is bent. yaw turns, pitch looks down.
export function camera(yaw, pitch) {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  const right = [cy, 0, -sy]
  const up = [-sy * sp, cp, -cy * sp]
  const ahead = [-sy * cp, -sp, -cy * cp]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  return { matrix: [...right, ...up, ...ahead], see: (p) => [dot(p, right), dot(p, up), dot(p, ahead)] }
}
