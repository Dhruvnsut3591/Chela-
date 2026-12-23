import { useRef } from 'react'

// Moves to the next day when you finish one. Always turns the short way round.
export function Rocket({ spot }) {
  const last = useRef(spot.turn)
  const turn = last.current + ((((spot.turn - last.current) % 360) + 540) % 360) - 180
  last.current = turn
  return (
    <div className="rocket" style={{ transform: `translate(${spot.x}px, ${spot.y}px) rotate(${turn}deg)` }}>
      <svg viewBox="0 0 24 42" aria-hidden="true">
        <g fill="var(--teal)">
          <path d="M7 17L2 25v5l5-3zM17 17l5 8v5l-5-3z" />
          <circle cx="12" cy="31" r="2.4" />
          <circle cx="12" cy="36" r="1.7" />
          <circle cx="12" cy="40" r="1.1" />
        </g>
        <path d="M12 1c5 5 6 13 5 26H7C6 14 7 6 12 1z" fill="var(--ink)" />
        <circle cx="12" cy="13" r="2.5" fill="var(--bg)" />
      </svg>
    </div>
  )
}
