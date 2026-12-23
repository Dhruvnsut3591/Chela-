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

// What each agent says when its general chat is empty.
export const GENERAL = {
  Research: {
    title: 'General research',
    ask: 'What should we find out?',
    examples: ['Explain a new idea', 'What should I read first?'],
  },
  Study: {
    title: 'General study',
    ask: 'What are we studying?',
    examples: ['Make a revision plan', 'Explain a topic in simple words'],
  },
  Coding: {
    title: 'General coding',
    ask: 'What are we building?',
    examples: ['Where do I start with code?', 'Explain a coding word'],
  },
  Planning: {
    title: 'General planning',
    ask: 'What do you want to finish?',
    examples: ['What should I do today?', 'Make my week lighter'],
  },
  Content: {
    title: 'General content',
    ask: 'What are we making?',
    examples: ['Give me a video idea', 'Make my idea simpler'],
  },
  Assistant: {
    title: 'Ask anything',
    ask: 'How can I help?',
    examples: ['What should I do today?', 'Which agent should I use?'],
  },
}

const unitList = (text) =>
  text
    .split('\n')
    .map((u) => u.trim())
    .filter(Boolean)

function revisionPlan({ study }) {
  const units = unitList(study.units)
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

const AGENT_JOBS = {
  text: 'Each agent has one job.',
  rows: [
    ['Research', 'Finds and compares sources'],
    ['Study', 'Syllabus, PDFs and PYQs'],
    ['Coding', 'Explains and fixes code'],
    ['Planning', 'Roadmaps and missed days'],
    ['Content', 'Scripts and captions'],
  ],
}

const today = ({ today }) =>
  today
    ? {
        text: `${today.goal}, day ${today.number}: ${today.title}.`,
        after: 'Open Roadmap to pick Easy or Free, and tap Done when you finish.',
      }
    : { text: 'You have no task waiting. Open Roadmap to start a new goal.' }

// Each skill shows the shape of its real answer. The blanks stay blank, because nothing here is made up.
const BY_SKILL = {
  'find-sources': () => ({
    text: 'Your sources will come as a short list like this.',
    rows: [
      ['1', 'Easiest page, and why it helps'],
      ['2', 'A deeper page, and why it helps'],
      ['3', 'The official page, to check facts'],
    ],
    after: 'Real links come with the real AI. I never make up a link.',
  }),
  compare: () => ({
    text: 'Two things will sit side by side like this.',
    rows: [
      ['What', 'One line about each'],
      ['Good', 'The best side of each'],
      ['Weak', 'What to watch out for'],
      ['Pick', 'One clear choice for you'],
    ],
  }),
  'short-summary': () => ({
    text: 'Your summary will have three parts.',
    rows: [
      ['Idea', 'The main idea in one line'],
      ['Points', 'Three short points'],
      ['Keep', 'One thing to remember'],
    ],
  }),
  'syllabus-units': ({ study }) => {
    const units = unitList(study.units)
    return units.length
      ? { text: 'These are your units. We go one at a time.', rows: units.map((u, i) => [`${i + 1}`, u]) }
      : { text: 'I do not have your units yet. Tap Syllabus at the top and type them. I never guess them.' }
  },
  'pdf-upload': () => ({
    text: 'Tap Add PDF at the top to keep a file here. I will read it once the real AI is connected, and always say which page an answer came from.',
  }),
  'pyq-analysis': ({ study }) => {
    const count = unitList(study.pyqs).length
    return count
      ? {
          text: `You saved ${count} question${count > 1 ? 's' : ''}. They will be sorted like this.`,
          rows: [
            ['First', 'Topics that repeat the most'],
            ['Next', 'Topics that come sometimes'],
            ['Last', 'Topics that came once'],
          ],
        }
      : {
          text: 'I do not have your questions yet. Tap PYQs at the top and paste them. I never make them up.',
        }
  },
  'revision-plan': revisionPlan,
  'simple-explainer': () => ({
    text: 'Type the name of a topic. I will explain it like this.',
    rows: [
      ['Easy', 'The idea in simple words'],
      ['Example', 'Something from daily life'],
      ['Word', 'The proper technical word'],
    ],
  }),
  'explain-code': () => ({
    text: 'Paste your code here. I will explain it like this.',
    rows: [
      ['Job', 'What it does, in one line'],
      ['Parts', 'Each part in simple words'],
      ['Key', 'The part to understand first'],
    ],
  }),
  'fix-an-error': () => ({
    text: 'Paste the error here. I will answer in this order.',
    rows: [
      ['Means', 'The error in simple words'],
      ['Cause', 'The most likely reason'],
      ['Fix', 'The smallest change to try'],
    ],
  }),
  practice: () => ({
    text: 'You will get one small question here, then a hint if you ask, then the answer.',
  }),
  'missed-days': ({ today }) => ({
    text: 'Welcome back. Nothing is lost.',
    rows: [
      ['First', '5 minutes: look at the last thing you finished'],
      ['Then', today ? `Day ${today.number}: ${today.title}` : 'One small task'],
    ],
    after: 'The other days wait for you. They moved forward by themselves.',
  }),
  'topic-research': () => ({
    text: 'Your topic will come back like this.',
    rows: [
      ['Angle', 'The one idea of the video'],
      ['For', 'Who it is for'],
      ['Check', 'Facts to check before filming'],
    ],
  }),
  scripts: () => ({
    text: 'Your script will have four parts.',
    rows: [
      ['Open', 'A question or a surprise'],
      ['Idea', 'One thing, in spoken words'],
      ['Show', 'What people see on screen'],
      ['End', 'A line that leads to the next video'],
    ],
  }),
  captions: () => ({
    text: 'Your caption will look like this.',
    rows: [
      ['Line 1', 'The main idea'],
      ['Line 2', 'One more detail'],
      ['Ask', 'A question people can answer'],
      ['Tags', 'Up to 5 that fit'],
    ],
  }),
  'style-study': () => ({
    text: 'Paste a YouTube link. I will tell you these things.',
    rows: [
      ['Open', 'How the first seconds work'],
      ['Speed', 'How fast it cuts'],
      ['Try', 'Three ideas to use in your own way'],
    ],
    after: 'I can watch it only after the real AI is connected.',
  }),
  'animation-prompts': () => ({
    text: 'You will get one prompt for each shot.',
    rows: [
      ['Shot 1', 'What is seen, how it moves, how long'],
      ['Shot 2', 'The same character and colours'],
    ],
  }),
  'episode-script': () => ({
    text: 'Your next episode will have this shape.',
    rows: [
      ['Before', 'One line about the last episode'],
      ['New', 'One new idea'],
      ['Next', 'A question for the next episode'],
    ],
    after: 'Tell me what the last episode was about, and I will start from there.',
  }),
  'stickman-animation': () => ({
    text: 'Your video plan will look like this.',
    rows: [
      ['Shot 1', 'The stick figure has a problem'],
      ['Shot 2', 'It tries something'],
      ['Shot 3', 'It works, with 3 words on screen'],
    ],
  }),
  'pick-an-agent': () => AGENT_JOBS,
}

export function sampleAnswer({ items = [], ...question }) {
  const answer = wordsFor(question)
  if (!items.length) return answer
  const kept =
    items.length === 1
      ? 'I kept what you added. The real AI will read it in Stage 3.'
      : `I kept the ${items.length} things you added. The real AI will read them in Stage 3.`
  return { ...answer, after: answer.after ? `${answer.after} ${kept}` : kept }
}

function wordsFor({ agent, skill, text, context }) {
  if (skill) return BY_SKILL[skill](context)
  if (/today/i.test(text)) return today(context)
  if (/which agent/i.test(text)) return AGENT_JOBS
  if (agent === 'Study' && /plan|revis/i.test(text)) return revisionPlan(context)
  if (/^explain a topic/i.test(text)) return { text: 'Sure. Which topic should I explain? Type its name.' }
  return { text: `This is a sample answer. The real ${agent} agent is connected in Stage 3.` }
}

// Jobs that pass from one helper to the next, shown as a strip.
export const stepsFor = (agent, skill, text) =>
  skill === 'revision-plan' || (agent === 'Study' && !skill && /plan|revis/i.test(text))
    ? ['PDF', 'Topics', 'Revision plan']
    : null
