// Small line icons, drawn for Chela.
const ICONS = {
  home: 'M12 4a8 8 0 1 0 .01 0M12 12l3-4',
  roadmap: 'M5 19c12 1 14-4 7-7s-4-8 6-7M19.5 3.500a1.500 1.500 0 1 0 .01 0',
  drafts: 'M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5',
  settings: 'M3 7h8M17 7h4M3 17h4M13 17h8M14 4.200a2.800 2.800 0 1 0 .01 0M10 14.200a2.800 2.800 0 1 0 .01 0',
  back: 'M20 12H5M11 6l-6 6 6 6',
  up: 'M12 20V5M6 11l6-6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  photo: 'M3 5h18v14H3zM3 16.500l5-5 4.500 4.500 3-3 5.500 4.500M15.500 8a1 1 0 1 0 .01 0',
  video: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  sound: 'M9 17.500V6l10-2v11.500M6.500 15a2.500 2.500 0 1 0 .01 0M16.500 13a2.500 2.500 0 1 0 .01 0',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  link: 'M10 14a4 4 0 0 0 6 .4l3-3a4.200 4.200 0 0 0-6-6L11.500 7M14 10a4 4 0 0 0-6-.4l-3 3a4.200 4.200 0 0 0 6 6l1.500-1.600',
  person: 'M12 4.500a3.500 3.500 0 1 0 .01 0M5 20c.5-4 3.200-6 7-6s6.500 2 7 6',
  edit: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',
}

export const Icon = ({ name, size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)
