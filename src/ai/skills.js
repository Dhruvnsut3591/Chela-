// Every skill: a short set of instructions that an agent follows in a chat.
// You can change the words inside the app (Drafts, Skills). Your words are saved apart from these first versions.
// The small dots around an agent open the skills with the same name.
const list = (agent, skills) => skills.map((skill) => ({ agent, ...skill }))

export const SKILLS = [
  ...list('Research', [
    {
      id: 'find-sources',
      name: 'Find sources',
      about: 'Finds a few good pages to read',
      text: 'Find 3 to 5 sources I can trust.\nFor each one, say in one line why it is useful.\nShow the real link. If you are not sure a link is real, leave it out.\nStart with the easiest one.',
      examples: ['Find sources for my next episode', 'Find a simple page for beginners'],
    },
    {
      id: 'compare',
      name: 'Compare',
      about: 'Puts two or more things side by side',
      text: 'Compare the things I name in a small table.\nUse 4 rows at most: what it is, good side, weak side, when to use it.\nEnd with one clear pick for me and say why.',
      examples: ['Compare two things for me', 'Which one should I use?'],
    },
    {
      id: 'short-summary',
      name: 'Short summary',
      about: 'Makes long things short',
      text: 'Give me the main idea in one line.\nThen 3 short points.\nThen one thing I should remember.\nUse simple words and do not add anything that is not in the text.',
      examples: ['Summarise a text for me', 'Give me the main idea in one line'],
    },
  ]),
  ...list('Study', [
    {
      id: 'syllabus-units',
      name: 'Syllabus units',
      about: 'Teaches your syllabus, one unit at a time',
      text: 'Teach one unit at a time, in the order of my syllabus.\nStart with a real life example, then the idea, then the formula if there is one.\nAsk me one small question before moving on.\nUse only units from my own syllabus.',
      examples: ['Start with my first unit', 'What are my units?'],
    },
    {
      id: 'pdf-upload',
      name: 'PDF upload',
      about: 'Answers from your own PDFs',
      text: 'Answer from my PDFs first.\nSay which PDF and which page the answer came from.\nIf the PDF does not have the answer, say so.',
      examples: ['What can you do with my PDFs?', 'Make notes from my PDF'],
    },
    {
      id: 'pyq-analysis',
      name: 'PYQ analysis',
      about: 'Finds what repeats in past papers',
      text: 'Read the past questions I pasted.\nTell me which topics repeat the most.\nSort them: do first, do next, do if there is time.\nNever make up a question.',
      examples: ['Which topics repeat?', 'What should I do first?'],
    },
    {
      id: 'revision-plan',
      name: 'Revision plan',
      about: 'A small plan before an exam',
      text: 'Make a revision plan from my own units.\nOne small task a day, about 10 minutes.\nKeep the last day for a quick look at everything.\nIf I missed days, start again gently.',
      examples: ['Make a revision plan', 'My exam is close. Where do I start?'],
    },
    {
      id: 'simple-explainer',
      name: 'Simple explainer',
      about: 'Explains hard things in easy words',
      text: 'Explain it as if I am new to it.\nUse simple English and short sentences.\nGive one example from daily life.\nThen tell me the proper technical word.\nEnd with one line I can remember.',
      examples: ['Explain a topic in simple words', 'Give me an example from daily life'],
    },
  ]),
  ...list('Coding', [
    {
      id: 'explain-code',
      name: 'Explain code',
      about: 'Tells you what a piece of code does',
      text: 'Say what the code does in one line.\nThen explain it part by part, in simple words.\nPoint out the one part that is most important to understand.',
      examples: ['Explain my code', 'What does this line do?'],
    },
    {
      id: 'fix-an-error',
      name: 'Fix an error',
      about: 'Finds the cause and the smallest fix',
      text: 'Tell me what the error means in simple words.\nSay the most likely cause.\nGive the smallest fix first, and say where to put it.\nIf you need to see more code, ask for it.',
      examples: ['I have an error', 'My code runs but gives a wrong answer'],
    },
    {
      id: 'practice',
      name: 'Practice',
      about: 'One small coding question at a time',
      text: 'Give me one small question at a time.\nWait for my answer before you show yours.\nGive a hint first if I am stuck.\nMake the next one a little harder if I got it right.',
      examples: ['Give me one question', 'Give me a hint'],
    },
  ]),
  ...list('Planning', [
    {
      id: 'missed-days',
      name: 'Missed days',
      about: 'A kind restart after a break',
      text: 'Never make me feel guilty.\nStart with a very small revision of the last thing I finished.\nThen give one task for today.\nMove the rest of the plan forward by itself.',
      examples: ['I missed some days', 'Help me start again'],
    },
  ]),
  ...list('Content', [
    {
      id: 'topic-research',
      name: 'Topic research',
      about: 'Finds the angle for your next video',
      text: 'Help me find one clear angle for an engineering video.\nSay who it is for and what they will learn.\nList the facts I must check before filming.\nContinue from my older videos and do not repeat them.',
      examples: ['Help me with my next topic', 'Give me an angle for a video'],
    },
    {
      id: 'scripts',
      name: 'Scripts',
      about: 'Writes a short video script',
      text: 'Write a script I can say in under 60 seconds.\nOpen with a question or a surprise.\nExplain one idea only.\nEnd by pointing to the next video.\nUse spoken words, not book words.',
      examples: ['Write a short script', 'Give me a stronger first line'],
    },
    {
      id: 'captions',
      name: 'Captions',
      about: 'Writes the words under your post',
      text: 'Write a caption that starts with the main idea.\nTwo or three short lines.\nAdd one question people can answer.\nAdd up to 5 hashtags that fit the topic.',
      examples: ['Write a caption', 'Make my caption shorter'],
    },
    {
      id: 'style-study',
      name: 'Style study',
      about: 'Learns the style of a video you paste',
      text: 'Look at the video I paste.\nTell me how it opens, how fast it cuts and how it explains.\nGive me 3 things I can try in my own way.\nNever copy its words or its characters.',
      examples: ['Study the style of a video', 'What can I learn from a style?'],
    },
    {
      id: 'animation-prompts',
      name: 'Animation prompts',
      about: 'Writes prompts for animation tools',
      text: 'Write one prompt for each shot.\nSay what is seen, how it moves and how long it is.\nKeep the same character and colours in every shot.\nKeep each prompt under 50 words.',
      examples: ['Write animation prompts', 'Make a prompt for one shot'],
    },
    {
      id: 'episode-script',
      name: 'Episode script',
      about: 'Writes the next part of your series',
      text: 'Write the next episode of my series.\nStart with one line that reminds people of the last episode.\nTeach one new idea.\nEnd with a small question that the next episode answers.',
      examples: ['Write my next episode', 'Link it to my last episode'],
    },
    {
      id: 'stickman-animation',
      name: 'Stickman animation',
      about: 'Plans a small stick figure video',
      text: 'Plan a stick figure video in 5 shots or fewer.\nFor each shot, say what the stick figure does and what is written on screen.\nOne idea in each shot.\nKeep it easy to draw.',
      examples: ['Plan a stickman video', 'Make it 3 shots'],
    },
  ]),
  ...list('Assistant', [
    {
      id: 'pick-an-agent',
      name: 'Pick an agent',
      about: 'Tells you which agent fits your job',
      text: 'Ask what I want to finish.\nTell me the one agent and the one skill that fit best.\nSay why in one line.',
      examples: ['Which agent should I use?', 'I want to make a video'],
    },
  ]),
]

const BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]))
export const skillById = (id) => BY_ID[id] || null
export const skillFor = (agent, name) => SKILLS.find((s) => s.agent === agent && s.name === name) || null

// The words the agent follows: yours if you changed them, or the first version.
export const skillText = (id, edits) => edits[id] ?? BY_ID[id].text

// Keeps an edit only when it is really different from the first version.
export function editSkill(edits, id, text) {
  const { [id]: _, ...rest } = edits
  const clean = text.trim()
  return !clean || clean === BY_ID[id].text ? rest : { ...rest, [id]: clean }
}
