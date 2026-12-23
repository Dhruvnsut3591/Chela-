// All motion timings, in milliseconds. Change them here only.
export const MOTION = {
  press: 120, // a button being pushed (also in styles/tokens.css)
  menu: 150, // changing screens
  agent: 300, // an agent's logo growing into the chat header
  open: 1200, // the app opening
  finish: 1200, // finishing a task
  rocket: 600, // the rocket moving to the next day (also in styles/roadmap.css)
  path: 1000, // a roadmap path drawing itself, the first time only
  join: 900, // a new roadmap flying into the orbit, and its line drawing itself
  melt: 280, // one roadmap logo changing into another
  hop: 400, // the beagle jumping to the next block
  hops: 260, // the same, when it has further to go
  look: 120, // then it looks at the piece, and that part opens
  think: 1500, // how long a sample answer "thinks"
}
