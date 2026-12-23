// Original art. Each agent: its logo path, then the small dots that open inside it.
export const AGENTS = {
  Research: {
    path: 'M3 12l12-6 3 6-12 6zM15 6l3-1.500 3.500 6.500L18 12M10 16l-3 6M11 15.500l4 6.500',
    tools: ['Find sources', 'Compare', 'Short summary'],
  },
  Study: {
    path: 'M12 6C9 4 6 3.500 2.500 4v14c3.500-.5 6.500 0 9.500 2 3-2 6-2.500 9.500-2V4C18 3.500 15 4 12 6zM12 6v14',
    tools: ['Syllabus units', 'PDF upload', 'PYQ analysis', 'Revision plan'],
  },
  Coding: {
    path: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
    tools: ['Explain code', 'Fix an error', 'Practice'],
  },
  Planning: {
    path: 'M12 9a3 3 0 1 0 .01 0M12 3a9 9 0 1 0 6.500 2.800M18.500 3a1.800 1.800 0 1 0 .01 0',
    tools: ['Roadmap', 'Today', 'Missed days'],
  },
  Content: {
    path: 'M3 5h18v14H3zM10 9l5 3-5 3zM3 9h3M3 15h3M18 9h3M18 15h3',
    tools: ['Topic research', 'Scripts', 'Captions', 'Style study', 'Animation prompts'],
  },
  Assistant: {
    path: 'M4 4h16v12h-9l-5 4v-4H4zM8 8.500h8M8 12h5',
    tools: ['Ask anything', 'Pick an agent', 'My skills'],
  },
}

export const NAMES = Object.keys(AGENTS)
export const TICK = 'M3.500 13l6 6L21 5.500'
