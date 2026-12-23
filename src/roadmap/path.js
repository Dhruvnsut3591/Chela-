import { DAYS, PER_PLANET } from './plan.js'

// Works out where everything sits: the path swings left and right, half a circle around each planet.
const PLANETS = DAYS / PER_PLANET
const TOP = 46
const ANGLE = Math.PI / PER_PLANET

export function layOut(width) {
  const middle = width / 2
  const r = Math.min(130, middle - 46)
  const place = (day, radius = r) => {
    const planet = Math.min(PLANETS - 1, Math.floor((day + 0.5) / PER_PLANET))
    const angle = (day + 0.5 - planet * PER_PLANET) * ANGLE - Math.PI / 2
    const side = planet % 2 ? -1 : 1
    return {
      x: middle + side * Math.cos(angle) * radius,
      y: TOP + r + planet * 2 * r + Math.sin(angle) * radius,
      turn: (side * angle * 180) / Math.PI + 180,
    }
  }
  const dots = []
  for (let day = 0; day < DAYS - 1; day++)
    for (const part of [0.41, 0.47, 0.53, 0.59]) dots.push({ ...place(day + part), day })
  return {
    height: TOP * 2 + r * 2 * PLANETS,
    dots,
    days: Array.from({ length: DAYS }, (_, i) => place(i)),
    planets: Array.from({ length: PLANETS }, (_, i) => ({
      x: middle + (i % 2 ? 22 : -22),
      y: TOP + r + i * 2 * r,
    })),
    rocket: (day) => place(day, r - 50),
  }
}
