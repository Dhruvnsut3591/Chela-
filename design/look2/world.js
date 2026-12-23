// The beagle, the board and the three pieces, written as shapes. All our own.
const SHAPES = `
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
float dotSize(float light) { return uNight > .5 ? clamp(light, .035, 1.) : clamp(1.04 - light * 1.32, .06, 1.); }
// The same for planets and pieces, which need a clear edge on a pale screen.
float solid(float light) { return uNight > .5 ? clamp(light, .05, 1.) : clamp(1.02 - light * .86, .2, 1.); }
vec3 ray(out vec3 dir) {
  vec2 uv = (gl_FragCoord.xy - uSize * .5) / uSize.x * 2. * uView;
  dir = mCam[2];
  return uEye + mCam[0] * uv.x + mCam[1] * uv.y - dir * 12.;
}`

export const BEAGLE = `${SHAPES}
uniform vec4 uDog; uniform float uDogSize; uniform vec4 uPose; uniform vec4 uHead; uniform float uBoard;
uniform float uTile; uniform vec3 uPieces3[3]; uniform float uTurn; uniform float uPick; 
vec3 P, K; // the point on the dog, and on its head

vec2 dog(vec3 p) {
  p -= uDog.xyz; p.xz = rot(-uDog.w) * p.xz; p /= uDogSize;
  float far = length(p - vec3(.1, .95, 0.)) - 1.45;
  if (far > .4) return vec2(far * uDogSize, 0.);
  p.y /= uHead.w;
  p.y -= .85; p.xy = rot(uPose.x) * p.xy; p.y += .85;
  P = p;
  vec3 m = vec3(p.xy, abs(p.z));
  // body, chest and neck
  float b = ell(p - vec3(.30, .95, 0.), vec3(.44, .335, .28));
  b = smin(b, ell(p - vec3(-.36, .98, 0.), vec3(.46, .27, .245)), .2);
  b = smin(b, cap(p, vec3(.5, 1.08, 0.), vec3(.76, 1.42, 0.), .185), .18);
  // front legs
  vec3 f = m - vec3(.44, .8, .15); f.xy = rot(uPose.y) * f.xy;
  float l = cap(f, vec3(0.), vec3(.01, -.68, 0.), .088);
  l = smin(l, ell(f - vec3(.06, -.73, 0.), vec3(.135, .07, .1)), .06);
  // back legs, with a bent knee
  vec3 h = m - vec3(-.56, .86, .13); h.xy = rot(uPose.z) * h.xy;
  float g = ell(h - vec3(.03, -.08, 0.), vec3(.2, .28, .13));
  g = smin(g, cap(h, vec3(.02, -.28, 0.), vec3(-.17, -.5, 0.), .078), .1);
  g = smin(g, cap(h, vec3(-.17, -.5, 0.), vec3(-.1, -.77, 0.), .066), .05);
  g = smin(g, ell(h - vec3(-.03, -.79, 0.), vec3(.135, .068, .095)), .05);
  b = smin(b, l, .08); b = smin(b, g, .08);
  // tail, up in the air
  vec3 t = p - vec3(-.76, 1.08, 0.); t.zy = rot(uHead.z) * t.zy;
  float q = cap(t, vec3(0.), vec3(-.17, .26, 0.), .066);
  q = smin(q, cap(t, vec3(-.17, .26, 0.), vec3(-.13, .62, 0.), .054), .06);
  b = smin(b, q, .06);
  // head: round skull, long square nose
  vec3 k = p - vec3(.78, 1.47, 0.); k.xz = rot(-uHead.y) * k.xz; k.xy = rot(uHead.x) * k.xy; k /= 1.16;
  K = k;
  float s = ell(k - vec3(.06, .15, 0.), vec3(.27, .245, .23));
  s = smin(s, box(k - vec3(.36, .035, 0.), vec3(.15, .055, .055), .07), .11);
  s *= 1.16; vec2 r = vec2(smin(b, s, .07), s < b ? 2. : 1.);
  // long soft ears that hang down
  vec3 e = vec3(k.xy, abs(k.z)) - vec3(.02, .3, .19); e.yz = rot(uPose.w) * e.yz;
  float ear = ell(e - vec3(-.03, -.27, .045), vec3(.17 - e.y * .05, .32, .055)) * 1.16;
  if (ear < r.x) r = vec2(ear, 3.);
  float dark = min(ell(k - vec3(.585, .085, 0.), vec3(.06, .05, .065)), length(vec3(k.xy, abs(k.z)) - vec3(.262, .205, .118)) - .058) * 1.16;
  if (dark < r.x) r = vec2(dark, 4.);
  r.x *= uDogSize * .92;
  return r;
}
// The coat: white legs, chest, nose and tail tip; black back; brown (our teal) head, ears and sides.
vec2 coat(float part) {
  if (part > 3.5) return length(vec3(K.xy, abs(K.z)) - vec3(.315, .245, .125)) < .03 ? vec2(1.6, 0.) : vec2(.02, 0.);
  if (part > 2.5) return vec2(.5, 1.);
  if (part > 1.5) return K.x > .235 + .1 * K.y || abs(K.z) < .035 + K.x * .1 ? vec2(1., 0.) : vec2(.62, 1.);
  if (P.x < -.7 && P.y > 1.16) return P.y > 1.45 ? vec2(1., 0.) : vec2(.2, 0.);
  float edge = .06 * sin(P.x * 8. + 1.);
  if (P.x < .5 && P.y > 1.0 + edge) return vec2(.16, 0.);
  if (P.y > 1.24 && P.x > .45) return abs(P.z) < .12 && P.x > .8 ? vec2(1., 0.) : vec2(.62, 1.);
  if (P.x < .3 && P.y > .86 + edge) return vec2(.6, 1.);
  if (P.x < -.34 && P.y > .56) return vec2(.6, 1.);
  return vec2(1., 0.);
}
// Three pieces, standing like chess pieces: cards, a speech bubble and a picture that plays.
float piece(vec3 p, float n) {
  float d = cyl(p - vec3(0., .06, 0.), .4, .05);
  d = min(d, cyl(p - vec3(0., .17, 0.), .29, .045));
  d = min(d, smin(cap(p, vec3(0., .2, 0.), vec3(0., .72, 0.), .09), ell(p - vec3(0., .2, 0.), vec3(.24, .1, .24)), .15));
  d = min(d, ell(p - vec3(0., .72, 0.), vec3(.22, .055, .22)));
  p.xz = rot(-uTurn) * p.xz; p.y -= 1.13; p.yz = rot(-.42) * p.yz; // the top leans back, to face you
  if (n < .5) {
    for (int i = 0; i < 3; i++) {
      float a = float(i) - 1.; vec3 q = p + vec3(0., .4, a * .13); q.xy = rot(a * .42) * q.xy;
      d = min(d, box(q - vec3(0., .5, 0.), vec3(.15, .23, .008), .03));
    }
  } else if (n < 1.5) {
    float b = box(p - vec3(0., .06, 0.), vec3(.34, .2, .03), .06);
    b = min(b, cap(p, vec3(-.16, -.1, 0.), vec3(-.27, -.36, 0.), .06));
    for (int i = 0; i < 3; i++) b = max(b, .062 - length(p.xy - vec2(float(i) * .2 - .2, .06)));
    d = min(d, b);
  } else {
    float b = box(p - vec3(0., .03, 0.), vec3(.36, .27, .025), .04);
    vec2 t = p.xy - vec2(-.02, .03);
    float play = max(-t.x - .1, max(dot(t, vec2(.5, .866)), dot(t, vec2(.5, -.866))) - .09);
    d = min(d, max(b, -play));
  }
  return d;
}
uniform vec3 uLand; // which block, and how far it is pushed down
float high(vec2 id) { return -.36 * fract(sin(dot(id, vec2(12.7, 78.2))) * 43.7) - (length(id - uLand.xy) < .5 ? uLand.z : 0.); }
vec2 map(vec3 p) {
  vec2 r = dog(p);
  if (uBoard > .5) for (int i = 0; i < 3; i++) {
    vec3 q = p - uPieces3[i];
    float far = max(length(q.xz) - .5, abs(q.y - .8) - .9);
    float d = far > .3 ? far : piece(q, float(i));
    if (d < r.x) r = vec2(d, 10. + float(i));
  }
  if (uBoard > 1.5) { // floating blocks
    vec2 id = floor(p.xz / uTile + .5), c = clamp(id, -2., 2.), q = p.xz - c * uTile;
    float d = box(vec3(q.x, p.y + .5 - high(c) , q.y), vec3(uTile * .5 - .07, .5, uTile * .5 - .07), .03);
    float edge = uTile * .5 - max(abs(q.x), abs(q.y));
    if (edge > 0.) d = min(d, edge + .05);
    if (d < r.x) r = vec2(d, 20. + mod(c.x + c.y, 2.));
  }
  return r;
}
void main() {
  vec3 dir, o = ray(dir), sun = normalize(-mCam[2] * .55 - mCam[0] * .55 + mCam[1] * .75);
  float t = 8., size = 0., teal = 0., halo = 9.; vec2 hit = vec2(1.);
  float stop = uBoard < 1.5 ? min(20., -o.y / dir.y) : 20.;
  bool found = false;
  for (int i = 0; i < 70; i++) {
    hit = map(o + dir * t);
    if (hit.x < .006) { found = true; break; }
    if (hit.y < 19.) halo = min(halo, hit.x); // how close the ray came to the beagle or a piece
    t += hit.x;
    if (t > stop) break;
  }
  vec3 p = o + dir * t;
  if (found) {
    vec3 n = vec3(0.);
    for (int i = 0; i < 4; i++) { vec3 e = corner(i); n += e * map(p + e * .004).x; }
    n = normalize(n);
    map(p);
    float lit = max(0., dot(n, sun)), rim = pow(1. - max(0., -dot(n, dir)), 3.);
    vec2 c = vec2(1., 0.);
    if (hit.y < 9.) { c = coat(hit.y); size = dotSize(c.x * (.2 + .85 * lit) + rim * .22 + (uBoard > .5 ? .13 * uNight : 0.)); teal = c.y; }
    else if (hit.y < 19.) { float on = step(abs(hit.y - 10. - uPick), .1); size = solid(.1 + .95 * lit * smoothstep(.0, .35, -dot(n, dir))); teal = on; }
    else {
      float top = step(.7, n.y), pale = hit.y - 20.;
      size = uNight > .5 ? (top > .5 ? mix(.05, .3, pale) : .03 + .16 * lit) : (top > .5 ? mix(.26, .03, pale) : .1 + .2 * (1. - lit));
      vec2 s = p.xz - uDog.xz; size = mix(size, uNight > .5 ? .01 : .6, .85 * top * exp(-dot(s, s) * 4.));
      teal = 1. - top; size *= smoothstep(.0, .07, halo);
    }
  } else if (uBoard < 1.5 && dir.y < 0.) { // the endless board, fading into loose dots
    vec3 f = o + dir * (-o.y / dir.y);
    vec2 id = floor(f.xz / uTile + .5);
    float pale = mod(id.x + id.y, 2.), away = length(f.xz - uEye.xz);
    if (uBoard < .5) { size = smoothstep(1.6, .9, away) * .3; }
    else size = mix(.03, .34, pale) * exp(-pow(away / (uTile * 2.9), 4.));
    vec2 s = f.xz - uDog.xz; float shade = exp(-dot(s, s) * 3.4 / (1. + uDog.y * 2.)) * (1. - uDog.y * .5);
    size = uNight > .5 ? size * (1. - .92 * shade) : max(size * .75, shade * .6);
    for (int i = 0; i < 3; i++) { vec2 w = f.xz - uPieces3[i].xz; if (uBoard > .5) size = uNight > .5 ? size * (1. - .8 * exp(-dot(w, w) * 7.)) : max(size, .45 * exp(-dot(w, w) * 7.)); }
    if (uBoard > .5) size *= smoothstep(.0, .09, halo);
  }
  gl_FragColor = vec4(size, teal, 0., 1.);
}`

// One dotted shape for each roadmap. While you swipe, one shape melts into the next.
export const PLANETS = `${SHAPES}
uniform mat3 mSpin; uniform float uAt; uniform float uTime; uniform vec2 uSpot; uniform float uBig; uniform float uLow;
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
  vec3 q = abs(p) - .31; // blocks
  return min(box(mod(p + .74, .74) - .37, vec3(.24), .05), 9.) + max(0., max(abs(p.x), max(abs(p.y), abs(p.z))) - .74) * .9;
}
float map(vec3 p) { float i = floor(uAt), f = smoothstep(0., 1., uAt - i); return mix(shape(p, i), shape(p, i + 1.), f); }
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
      float band = uAt < .5 && length(p) < .9 ? step(.55, sin(p.y * 13.)) : 0.;
      if (uAt < .5 && length(p) > 1.) band = 1.;
      size = solid(.1 + .95 * lit + rim * .25); teal = max(band, step(lit, .22));
    } else if (dot(v, v) < 1.9) size *= .4;
  }
  gl_FragColor = vec4(size, teal, 0., 1.);
}`

// The mind map: every roadmap is a planet, joined to the middle one by a line of dots.
export const MINDMAP = `${SHAPES}
uniform vec4 uNodes4[5]; uniform float uTurn; uniform float uPick; uniform float uTime;
${PLANETS.match(/float shape[\s\S]*?\n}\n/)[0]}
vec2 map(vec3 p) {
  vec2 r = vec2(9., 0.);
  for (int i = 0; i < 5; i++) {
    vec4 n = uNodes4[i]; vec3 q = p - n.xyz; float far = length(q) - n.w * 1.55;
    float line = i == 0 ? 9. : cap(p, vec3(0.), n.xyz, .042);
    if (line < r.x) r = vec2(line, 9.);
    float d = far;
    if (far < .12) {
      if (i == 4) { q = vec3(dot(q, mCam[0]), dot(q, mCam[1]), dot(q, mCam[2])); q.xz = rot(.5) * q.xz; }
      else { q.xz = rot(uTurn + float(i)) * q.xz; q.xy = rot(.35) * q.xy; }
      if (i == 4) { vec3 a = abs(q) / n.w; d = min(max(a.x - .85, max(a.y, a.z) - .22), max(a.y - .85, max(a.x, a.z) - .22)) * n.w * .9; }
      else if (i == 0) d = length(q) - n.w;
      else d = shape(q / n.w, float(i) - 1.) * n.w;
    }
    if (d < r.x) r = vec2(d, float(i));
  }
  return r;
}
void main() {
  vec3 dir, o = ray(dir), sun = normalize(-mCam[2] * .6 - mCam[0] * .55 + mCam[1] * .65);
  float t = 7.; vec2 hit = vec2(1.); bool found = false; float size = 0., teal = 0.;
  for (int i = 0; i < 64; i++) { hit = map(o + dir * t); if (hit.x < .008) { found = true; break; } t += hit.x * .92; if (t > 17.) break; }
  if (found) {
    vec3 p = o + dir * t, n = vec3(0.);
    if (hit.y > 8.) { float along = fract(length(p) * 3.2 - uTime * .35); size = uNight > .5 ? .1 + .3 * step(.5, along) : .16 + .3 * step(.5, along); teal = 1.; }
    else {
      for (int i = 0; i < 4; i++) { vec3 e = corner(i); n += e * map(p + e * .006).x; }
      n = normalize(n); float lit = max(0., dot(n, sun)), rim = pow(1. - max(0., -dot(n, dir)), 3.);
      size = solid(.12 + .92 * lit + rim * .3); teal = abs(hit.y - uPick) < .1 || hit.y < .5 || hit.y > 3.5 ? 1. : step(lit, .2);
    }
  }
  gl_FragColor = vec4(size, teal, 0., 1.);
}`
