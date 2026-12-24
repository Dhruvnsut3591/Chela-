# ZCHEAT Cheat sheet

### Chela in three lines
A free, private web app: one small task a day, six agents, up to 11 roadmaps. The phone saves first, Supabase keeps a locked copy, Render puts every change on **main** online. The answers are samples until a real AI is connected.

### Where things are
| Looking for | File or place |
| --- | --- |
| The rules for Claude, and the plan | `CLAUDE.md`, `PLAN.md`, `WHAT_I_WANT.md` |
| Who answers a question | `src/ai/router.js` (today: `samples.js`) |
| The 30 days, names, logos | `src/roadmap/plan.js`, `name.js`, `logos.js` |
| Saving on the phone, and online | `src/data/store.js`, `src/data/online.js` |
| Login, and the database lock | `src/login/auth.js`, `database/saved.sql` |
| Timings of all movement | `src/motion/timings.js` |

### Commands
| Command | Meaning |
| --- | --- |
| `npm ci`, then `npm run dev` | Install once, then start for building |
| `npm test` | 38 small checks |
| `npm run build`, `npm run preview` | Pack it, then look at the packed app |
| `node tests/taps.cjs` | A robot finger tries everything |

### Before you say yes
1. What was not tested?
2. Are all tests passed?
3. Pictures in light and dark?
4. Did I try it on my phone?
5. Is my old data still there?
6. Did only the right files change?

### When something is wrong
Where did it stop? What changed last? Does it happen in a new window? What is the first red line in the Console? If the live app is bad: go back first, repair later.

### Never
A password or secret key in code or chat. An invented link, PYQ or syllabus topic. A save to main without your yes. A paid thing without asking.

### A good task
Section, goal, why, rules, do not touch, done when, "show me the plan first".
