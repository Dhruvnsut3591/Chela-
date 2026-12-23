// Small line icons, drawn for Chela.
const ICONS = {
  home: 'M12 4a8 8 0 1 0 .01 0M12 12l3-4',
  roadmap: 'M5 19c12 1 14-4 7-7s-4-8 6-7M19.5 3.500a1.500 1.500 0 1 0 .01 0',
  skills: 'M8 8V4h12v12h-4M4 8h12v12H4z',
  settings: 'M3 7h8M17 7h4M3 17h4M13 17h8M14 4.200a2.800 2.800 0 1 0 .01 0M10 14.200a2.800 2.800 0 1 0 .01 0',
  back: 'M20 12H5M11 6l-6 6 6 6',
  up: 'M12 20V5M6 11l6-6 6 6',
  right: 'M4 12h15M13 6l6 6-6 6',
  close: 'M6 6l12 12M18 6L6 18',
}

export const Icon = ({ name, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)
