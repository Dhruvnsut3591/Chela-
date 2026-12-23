import { SHAPES } from '../dots/shapes.js'

// One dotted shape for each roadmap. While you swipe, one shape melts into the next.
// 0 ringed planet, 1 crystal, 2 twisted loop, 3 blocks, 4 moon, 5 plus (a new roadmap).
export const PLANETS = `${SHAPES}
uniform mat3 mSpin; uniform float uFrom; uniform float uTo; uniform float uMix; uniform float uAt;
uniform float uTime; uniform vec2 uSpot; uniform float uBig; uniform float uLow;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float shape(vec3 p, float n) {
  if (n < .5) { // ringed planet
    float ring = length(vec2(max(abs(length(p.xz) - 1.32) - .17, 0.), p.y)) - .025;
    return min(length(p) - .86, ring);
  }
  if (n < 1.5) { // cut crystal
    vec3 q = abs(p); q.y *= .74; q.xz = rot(.4) * q.xz; q = abs(q);
    return (q.x + q.y + q.z - 1.02) * .52;
  }
  if (n < 2.5) { // twisted loop
    float a = atan(p.z, p.x); vec2 q = vec2(length(p.xz) - .92, p.y); q = rot(a * 1.5) * q; q = abs(q) - .19;
    return (length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .07) * .7;
  }
  if (n < 3.5) { // blocks
    return min(box(mod(p + .74, .74) - .37, vec3(.24), .05), 9.) + max(0., max(abs(p.x), max(abs(p.y), abs(p.z))) - .74) * .9;
  }
  if (n < 4.5) { // moon with a small friend
    float d = length(p) - .84;
    d = max(d, .34 - length(p - vec3(.5, .45, .62))); d = max(d, .26 - length(p - vec3(-.62, -.1, .6)));
    d = max(d, .3 - length(p - vec3(.2, -.68, .5))); d = max(d, .3 - length(p - vec3(-.3, .3, -.85))); d = max(d, .24 - length(p - vec3(.6, -.2, -.65)));
    return min(d, length(p - vec3(1.12, .52, -.2)) - .15) * .85;
  }
  vec3 a = abs(p); // a plus, for a new roadmap
  return min(max(a.x - .82, max(a.y, a.z) - .2), max(a.y - .82, max(a.x, a.z) - .2)) * .9;
}
float map(vec3 p) { float a = shape(p, uFrom); return uMix < .001 ? a : mix(a, shape(p, uTo), smoothstep(0., 1., uMix)); }
void main() {
  vec2 uv = (gl_FragCoord.xy - uSize * .5) / uSize.x * 2.;
  float size = 0., teal = 0.;
  // drifting clouds of dots
  vec2 c = uv * vec2(1.1, 2.4) + vec2(uTime * .02 + uAt * .8, 0.);
  float cloud = noise(c * 2.) * .6 + noise(c * 4.3 + 7.) * .3 + noise(c * 9.) * .1;
  float low = smoothstep(uSpot.y + .1, uSpot.y - uBig * .9, uv.y) * smoothstep(uLow + .02, uLow + .16, uv.y);
  size = smoothstep(.47, .8, cloud) * low * .8;
  vec2 v = (uv - uSpot) / uBig;
  if (dot(v, v) < 3.2) {
    vec3 o = mSpin * vec3(v, 3.), dir = mSpin * vec3(0., 0., -1.), sun = mSpin * normalize(vec3(-.55, .65, .6));
    float t = 1., d = 1.; bool found = false;
    for (int i = 0; i < 60; i++) { d = map(o + dir * t); if (d < .008) { found = true; break; } t += d * .9; if (t > 5.) break; }
    if (found) {
      vec3 p = o + dir * t, n = vec3(0.);
      for (int i = 0; i < 4; i++) { vec3 e = corner(i); n += e * map(p + e * .006); }
      n = normalize(n);
      float lit = max(0., dot(n, sun)), rim = pow(1. - max(0., -dot(n, dir)), 3.);
      float ringed = uFrom < .5 ? 1. - uMix : uTo < .5 ? uMix : 0., far = length(p);
      float band = ringed > .5 ? (far > 1. ? 1. : step(.55, sin(p.y * 13.)) * step(far, .9)) : 0.;
      if (uFrom > 4.5 && uMix < .5 || uTo > 4.5 && uMix > .5) band = 1.;
      size = solid(.1 + .95 * lit + rim * .25); teal = max(band, step(lit, .22));
    } else if (dot(v, v) < 1.9) size *= .4;
  }
  gl_FragColor = vec4(size, teal, 0., 1.);
}`
