import { logoFor } from './logos.js'

// A roadmap's logo, flat.
export const LogoArt = ({ logo, style }) => (
  <svg className="logo-art" viewBox="0 0 24 24" style={style} aria-hidden="true">
    {logo.fill && <path className="fill" d={logo.fill} />}
    {logo.line && <path d={logo.line} style={{ strokeWidth: logo.wide }} />}
    {logo.letter && (
      <text className="fill" x="12" y="20" textAnchor="middle">
        {logo.letter}
      </text>
    )}
  </svg>
)

// The same logo with real thickness, like the logos of the agents.
export const RoadmapLogo = ({ plan }) => (
  <span className="logo3" data-fly="" data-plan={plan.id} aria-hidden="true">
    <b>
      {[0, 1, 2, 3, 4].map((i) => (
        <LogoArt key={i} logo={logoFor(plan)} style={{ transform: `translateZ(${i * 1.5}px)` }} />
      ))}
    </b>
  </span>
)
