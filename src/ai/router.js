import { MOTION } from '../motion/timings.js'
import { sampleAnswer } from './samples.js'

// Every question goes through here. In Stage 3 this file calls our own server, which picks
// the best free model and a backup model. API keys stay on that server, never in this app.
// items: files and links you added (src/add/items.js). readFile(id) in src/data/files.js gives a file itself.
// skill: { id, text } when the chat follows a skill (text is what the agent must follow), or null.
export async function askAgent({ agent, skill, text, items, context }) {
  await new Promise((done) => setTimeout(done, MOTION.think))
  return { ...sampleAnswer({ agent, skill: skill?.id, text, items, context }), model: null, sample: true }
}
