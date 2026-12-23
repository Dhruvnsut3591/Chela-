import { knownWord } from './logos.js'

// A roadmap starts with a whole prompt, but the orbit needs a short name. This finds it in your own words:
// "I want to learn GENAI from zero, one hour a day" becomes "GENAI". You can always change it.
export const LONGEST = 40
const GOOD = 26

// What comes right after these words is usually the topic.
const LEAD =
  /\b(?:learn(?:ing)?|study(?:ing)?|teach me|master(?:ing)?|understand|prepare for|practi[cs]e|crack|good at|better at|(?:course|roadmap|road map|plan|guide)\s+(?:for|on|about|of|in|to))\s+(?:(?:about|the|my|a|an|some|basics of|basic|how to)\s+)*/giu
const FIRST_LEAD = new RegExp(`^(?:${LEAD.source})`, 'iu') // "a course to master..."
// The topic stops here.
const END =
  /[.,;:!?()\n]|\s(?:from|in|with|so|because|for|within|by|using|to|that|which|but|at|as|every|daily|over|during|i|my|and (?:i|my|then))\s/iu
const NOT_A_TOPIC = /^(?:which|that|where|what|it|this|these|i|me|and|or|to|in|for|from|with)\b/iu
// The start of a sentence, not a topic yet.
const JUST_STARTED =
  /^(?:i|i'm|im|please|hi|hello|hey|can|could|make|create|build|give|help|my|we|mujhe|chela)\b/iu

const tidy = (text) => {
  let name = text.trim()
  if (name.length > GOOD) name = name.split(/\s(?:and|or)\s/iu)[0]
  while (name.length > GOOD && name.includes(' ')) name = name.slice(0, name.lastIndexOf(' '))
  name = name.replace(/["'“”‘’\s-]+$/u, '').replace(/^["'“”‘’\s-]+/u, '')
  return (name.charAt(0).toLocaleUpperCase() + name.slice(1)).slice(0, LONGEST)
}

// Gives back '' while your words do not say the topic yet.
export function nameFor(prompt) {
  const text = prompt.trim().replace(/[ \t]+/g, ' ')
  for (const lead of text.matchAll(LEAD)) {
    const rest = text.slice(lead.index + lead[0].length).replace(FIRST_LEAD, '')
    const topic = `${rest} `.split(END)[0].trim()
    if (topic && !NOT_A_TOPIC.test(topic)) return tidy(topic)
  }
  if (text.length <= GOOD && !JUST_STARTED.test(text)) return tidy(text)
  const word = knownWord(text)
  if (word) return tidy(word)
  return JUST_STARTED.test(text) ? '' : tidy(text.split(END)[0])
}

// The name to use when you made the roadmap without a clear topic: your first words.
export const anyName = (prompt) => nameFor(prompt) || tidy(prompt.trim().split(/\s+/).slice(0, 4).join(' '))
