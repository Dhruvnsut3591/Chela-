// Planets made of neat rows of dots, like the robot.
const TAU = Math.PI * 2
export function drawPlanet(c, kind, turn, { ink, teal, dark: night }, bright) {
  const q = Math.min(devicePixelRatio || 1, 2),
    n = 112
  if (c.width !== n * q) c.width = c.height = n * q
  const x = c.getContext('2d')
  x.setTransform(q, 0, 0, q, 0, 0)
  x.clearRect(0, 0, n, n)
  const R = [34, 37, 32, 35, 40][kind],
    m = n / 2,
    tilt = -0.3,
    dot = (a, b, r, l, t) => {
      x.globalAlpha = Math.max(0, Math.min(1, l)) * bright
      x.fillStyle = t ? teal : ink
      x.beginPath()
      x.arc(m + a, m + b, r, 0, TAU)
      x.fill()
    }
  const ring = (front) => {
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * TAU,
        s = Math.sin(a)
      if (s > 0 !== front) continue
      for (const k of [1.38, 1.52]) {
        const X = Math.cos(a) * R * k,
          Y = s * R * k * 0.28
        if (!front && Math.hypot(X, Y) < R) continue
        dot(X * Math.cos(tilt) - Y * Math.sin(tilt), X * Math.sin(tilt) + Y * Math.cos(tilt), 0.95, 0.75, 1)
      }
    }
  }
  if (kind === 1 || kind === 4) ring(false)
  for (let r = 0; r < 17; r++) {
    const lat = ((r + 0.5) / 17) * Math.PI - Math.PI / 2,
      k = Math.max(4, Math.round(40 * Math.cos(lat)))
    for (let i = 0; i < k; i++) {
      const lon = (i / k) * TAU + turn,
        z = Math.cos(lat) * Math.cos(lon)
      if (z < 0.02) continue
      const X = Math.cos(lat) * Math.sin(lon),
        Y = -Math.sin(lat),
        fixed = (i / k) * TAU
      if (
        kind === 2 &&
        [
          [0.35, 2.2, 0.3],
          [-0.35, 2.9, 0.22],
          [0.05, 4.4, 0.34],
          [-0.6, 5.5, 0.24],
          [0.6, 0.6, 0.24],
          [-0.2, 1.1, 0.2],
        ].some(([a, b, s]) => Math.abs(Math.hypot(lat - a, (fixed - b) * Math.cos(lat)) - s) < 0.09)
      )
        continue
      const L = Math.max(0, -X * 0.45 - Y * 0.45 + z * 0.6),
        band = kind === 0 ? r % 5 === 2 : kind === 3 ? r % 4 < 2 : kind === 4 ? r === 8 : false
      dot(
        X * R * Math.cos(tilt) - Y * R * Math.sin(tilt),
        X * R * Math.sin(tilt) + Y * R * Math.cos(tilt),
        0.8 + (night ? L : 1 - L) * 0.5,
        night ? 0.3 + L * 0.8 : 0.25 + (1 - L) * 0.7,
        band || (night ? L < 0.28 : L > 0.62),
      )
    }
  }
  if (kind === 1 || kind === 4) ring(true)
  if (kind === 3) {
    dot(44, -30, 4, 1, 1)
  }
  x.globalAlpha = 1
}
