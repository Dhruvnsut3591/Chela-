import { AGENTS } from './agents.js'

// An agent's logo with real thickness: the same drawing stacked five times.
export const Logo3 = ({ agent, fly }) => (
  <span className="logo3" data-fly={fly ? '' : undefined} aria-hidden="true">
    <b>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ transform: `translateZ(${i * 1.5}px)` }}>
          <path d={AGENTS[agent].path} />
        </svg>
      ))}
    </b>
  </span>
)
