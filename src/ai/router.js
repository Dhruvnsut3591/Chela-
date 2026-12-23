import { MOTION } from '../motion/timings.js'
import { sampleAnswer } from './samples.js'

// Every question goes through here. In Stage 3 this file calls our own server, which picks the agent,
// the best free model and a backup model. API keys stay on that server, never in this app.
export async function askAgent({ agent, text, context }) {
  await new Promise((done) => setTimeout(done, MOTION.think))
  return { ...sampleAnswer(agent, text, context), model: null, sample: true }
}
