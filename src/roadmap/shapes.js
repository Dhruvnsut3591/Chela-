import { SHAPES } from '../dots/shapes.js'

// The orbit of logos. Each logo is a flat picture (sheet.js) made thick, so it is a real 3D thing.
// Everything is in pixels here. For each dot, only the logo under that dot is worked out.
export const MOST = 15 // how many logos fit in one drawing
export const LOGOS_3D = `${SHAPES}
uniform vec4 uNodes4[${MOST}]; // where: x, y, half its width, and its tile in the sheet
uniform vec3 uTurns3[${MOST}]; // turned sideways, nodded, and 1 when its front is teal
uniform vec3 uMelt; // which logo is changing, into which tile, and how far it is
uniform vec2 uScreen; uniform sampler2D uSheet;
float tile, next, melt;
float look(float n, vec2 q) { return texture2D(uSheet, (vec2(mod(n, 4.), floor(n / 4.)) + q) / 4.).r - .5; }
float flat2(vec2 p) {
  vec2 c = clamp(p, -.97, .97), q = vec2(c.x, -c.y) * .5 + .5;
  float d = look(tile, q);
  if (melt > 0.) d = mix(d, look(next, q), melt);
  return d + length(p - c);
}
float map(vec3 p) {
  float d = flat2(p.xy);
  float thick = .16 + .05 * smoothstep(0., .1, -d); // a soft edge, like a pillow
  vec2 w = vec2(d, abs(p.z) - thick);
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .012;
}
// Draws one logo for this dot: how big the dot is, and how teal. Nothing where the logo is not.
vec2 logo(vec4 node, vec3 turn, vec2 at) {
  tile = node.w;
  vec2 v = (at - node.xy) / node.z * vec2(1., -1.);
  float a = cos(turn.x), b = sin(turn.x), c = cos(turn.y), s = sin(turn.y);
  mat3 m = mat3(a, 0., -b, -b * s, c, -a * s, b * c, s, a * c); // right, up and towards you
  vec3 o = m * vec3(v, 1.5), dir = -m[2], sun = m * normalize(vec3(-.5, .6, .62));
  float t = 0., d = 1.; bool found = false;
  for (int i = 0; i < 40; i++) { d = map(o + dir * t); if (d < .006) { found = true; break; } t += d * .8; if (t > 3.) break; }
  if (!found) return vec2(0.);
  vec3 p = o + dir * t, n = vec3(0.);
  for (int i = 0; i < 4; i++) { vec3 e = corner(i); n += e * map(p + e * .012); }
  n = normalize(n);
  float size = solid(.16 + .92 * max(0., dot(n, sun))), front = smoothstep(.45, .7, abs(n.z));
  if (front > .5) size = max(size, uNight > .5 ? .5 : .55);
  return vec2(size, max(1. - front, turn.z));
}
void main() {
  float px = uScreen.x / uSize.x;
  vec2 at = vec2(gl_FragCoord.x * px, uScreen.y - gl_FragCoord.y * px);
  // Two logos can pass over each other. The later one is in front, and the other shows around it.
  vec4 one = vec4(0.), two = vec4(0.); vec3 turn1 = vec3(0.), turn2 = vec3(0.); float melt1 = 0., melt2 = 0.;
  for (int i = 0; i < ${MOST}; i++) {
    vec4 k = uNodes4[i]; vec2 d = at - k.xy;
    if (k.z > 1. && dot(d, d) < k.z * k.z * 1.7) {
      two = one; turn2 = turn1; melt2 = melt1;
      one = k; turn1 = uTurns3[i]; melt1 = abs(uMelt.x - float(i)) < .1 ? uMelt.z : 0.;
    }
  }
  vec2 dot2 = vec2(0.); next = uMelt.y;
  if (one.z > 0.) { melt = melt1; dot2 = logo(one, turn1, at); }
  if (dot2.x == 0. && two.z > 0.) { melt = melt2; dot2 = logo(two, turn2, at); }
  gl_FragColor = vec4(dot2, 0., 1.);
}`
