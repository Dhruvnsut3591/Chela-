// Small line icons, drawn for Chela.
const ICONS = {
  home: 'M12 4a8 8 0 1 0 .01 0M12 12l3-4',
  roadmap: 'M5 19c12 1 14-4 7-7s-4-8 6-7M19.5 3.500a1.500 1.500 0 1 0 .01 0',
  drafts: 'M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5',
  settings: 'M3 7h8M17 7h4M3 17h4M13 17h8M14 4.200a2.800 2.800 0 1 0 .01 0M10 14.200a2.800 2.800 0 1 0 .01 0',
  back: 'M20 12H5M11 6l-6 6 6 6',
  up: 'M12 20V5M6 11l6-6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  edit: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',
}

export const Icon = ({ name, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)
