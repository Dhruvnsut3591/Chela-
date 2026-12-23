// Sample words only. Nothing here is real study material, and every answer is marked "Sample".

export const TASKS = {
  easy: { minutes: 10, text: 'Watch one short video and write 3 lines about it.' },
  free: { minutes: 45, text: 'Watch the full lesson, then solve 5 practice questions.' },
}

export const GENAI_PARTS = ['Basics', 'Prompts', 'Tools', 'Build', 'Project']
export const GENAI_DAYS = [
  ...[
    'What GenAI is',
    'Where people use it',
    'What tokens are',
    'How it picks words',
    'Where it goes wrong',
    'Recap and quiz',
  ],
  ...[
    'Your first prompt',
    'Clear instructions',
    'Giving examples',
    'Step by step prompts',
    'Checking answers',
    'Recap and quiz',
  ],
  ...['Chat tools', 'Image tools', 'Voice tools', 'Free limits', 'Safe use', 'Recap and quiz'],
  ...[
    'What an API is',
    'Your first API call',
    'Send it a document',
    'Search your notes',
    'A small chatbot',
    'Recap and quiz',
  ],
  ...['Pick a project', 'Plan it', 'Build, part 1', 'Build, part 2', 'Test it', 'Show it'],
]

export const EXAMPLES = {
  Study: ['Make a revision plan', 'Explain a topic in simple words'],
  Assistant: ['What should I do today?', 'Which agent should I use?'],
}

const unitList = (text) =>
  text
    .split('\n')
    .map((u) => u.trim())
    .filter(Boolean)

function studyAnswer(text, { study }) {
  const units = unitList(study.units)
  if (/plan|revis/i.test(text)) {
    if (!units.length)
      return {
        text: 'Here is how a small 3-day plan will look.',
        rows: [
          ['Day 1', 'Topic 1 and Topic 2, 10 minutes'],
          ['Day 2', 'Topic 3, then 5 practice questions'],
          ['Day 3', 'Quick look at all three'],
        ],
        after: 'Tap Syllabus at the top and type your real units. Then I will use their names.',
      }
    return {
      text: 'Here is a simple plan with your own units.',
      rows: [
        ...units.slice(0, 7).map((unit, i) => [`Day ${i + 1}`, `${unit}, 10 minutes`]),
        [`Day ${Math.min(units.length, 7) + 1}`, 'Quick look at everything'],
      ],
      after: units.length > 7 ? 'I showed the first 7 units, so it stays small.' : '',
    }
  }
  if (/^explain a topic/i.test(text)) return { text: 'Sure. Which topic should I explain? Type its name.' }
  return { text: 'This is a sample answer. The real Study agent is connected in Stage 3.' }
}

function assistantAnswer(text, { today }) {
  if (/today/i.test(text))
    return today
      ? {
          text: `Day ${today.number}: ${today.title}.`,
          after: 'Open Home and tap Easy or Free to pick the size.',
        }
      : { text: 'All 30 days are done. Open Roadmap to pick a new goal.' }
  if (/which agent/i.test(text))
    return {
      text: 'Each agent has one job.',
      rows: [
        ['Research', 'Finds and compares sources'],
        ['Study', 'Syllabus, PDFs and PYQs'],
        ['Coding', 'Explains and fixes code'],
        ['Planning', 'Roadmap and missed days'],
        ['Content', 'Scripts and captions'],
      ],
    }
  return { text: 'This is a sample answer. In Stage 3, I will pick the right agent for you.' }
}

export const sampleAnswer = (agent, text, context) =>
  agent === 'Study' ? studyAnswer(text, context) : assistantAnswer(text, context)

// Jobs that pass from one helper to the next, shown as a strip.
export const stepsFor = (agent, text) =>
  agent === 'Study' && /plan|revis/i.test(text) ? ['PDF', 'Topics', 'Revision plan'] : null
