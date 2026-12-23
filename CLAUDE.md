# Chela: rules for every session

Chela is a free personal AI app for one person, Dhruv, an engineering student who also makes educational videos.
It is used mostly on an Android phone. It is for "lazy ambitious people": **one small task, never a long list.**

Dhruv does not code. **Use very simple words. Ask before moving ahead. Give one step at a time.**

## Where we are

The full step list is in `PLAN.md`. Tick things off there as they are finished.

- [x] Stage 1: design, in `design/`. Approved and saved to `main`.
- [x] Stage 2A: the first working app with the new look. Approved and saved to `main` on 23 December 2026.
      Only the hosting on Render is left. It waits for Dhruv (see "Where it runs").
- [x] Roadmaps as one connected orbit, a whole prompt for each roadmap, and typing boxes that grow upwards.
      Approved and saved to `main` on 23 December 2026.
- [ ] A plus in every prompt box (photo or video, document, link): built and tested on the branch.
      **Waits for Dhruv's yes before it goes to `main`.**
- [ ] Stage 2B: everything else. **Ask Dhruv before starting.**
- [ ] Stage 3: only after Dhruv says "connect". Login and Supabase first, then the real AI, one agent at a time, then n8n.

Do not start a stage before its go-ahead. After each approved stage: save to `main` and say in simple words what changed.
Close to a usage limit: stop at a safe point and write what is left here.

## Design rules (agreed so far)

The first idea was a retro matchbox look. Dhruv rejected it, and also rejected a cartoon robot. The agreed look is:

- **Futuristic, clean, made of dots.** The robot head is neat rows of dots with a visor and two pill eyes. Planets use the same dots.
- **Orbit.** Tap the robot: six agents open in a 3D orbit. Tap an agent: its own small dots open. Dragging spins and tilts the logos in 3D.
- **Colours** are only in `design/tokens.css`.
  - Dark: background `#080A10`, text `#EEF6F6`, teal `#45CFC6`. Light: background `#EDF1F2`, text `#0A0D14`, teal `#0B8C88`.
  - Orange `#FF6B35` with dark text is for **the one main button on a screen**, nothing else.
  - In light mode, orange and teal are for shapes and buttons only, never for text.
- **Fonts:** Geist 600 for titles, Atkinson Hyperlegible for reading. Both are free and stored in the project.
- **Chat screens are the calmest:** plain background, 16px text or larger.
- Text contrast 4.5:1 or more. Buttons 48px or more, main buttons near the thumb. Nothing cut off at 360px wide.
- **Avoid:** purple gradients, neon glow, glass cards, grids of identical rounded cards, emojis, hard-to-read "space" fonts, copied logos or characters.

## The new look (asked for on 23 December 2026)

Where this differs from other parts of this file, this part wins.

- **Home:** only the robot, much bigger, and the bottom menu. No Today panel and no "Ask anything" box. A finger spins the robot.
- **Agent:** its options in 3D on top and a general chat box below, on one screen. Tapping an option opens a chat that follows that skill.
  Four options do not open a chat: Planning's Roadmap and Today, Assistant's My skills and Ask anything.
- **Roadmap tab:** only the animation. Every roadmap is a 3D dotted logo that fits its topic, all joined by a dotted line in one orbit.
  **Nothing sits in the middle.** A small name under each logo. "New" is one of the spots. No other text or buttons before a tap.
  - Tap a logo: it comes forward, and a small panel shows today's task, Easy or Free, Done, the prompt (tap to change it), Change logo and Open roadmap (the spaceship path).
  - Tap New and write a **whole prompt** (many lines). Chela finds a short name in it (`name.js`), and Dhruv can change the name. The plus turns into the matching logo, flies out and joins the others. The page updates by itself.
  - The prompt is saved as `plan.prompt`, for the real AI in Stage 3. Until then the days are samples, and the panel says so.
  - No matching logo: the first letter of the goal in 3D dots. At most 11 roadmaps, so names stay easy to read and tap.
- **The path:** each day has a small blog logo and video logo. Dhruv adds the links.
- **Drafts** takes the place of Skills in the menu. Floating 3D blocks with a beagle, in dots, that hops to Skills, Chat history or Past work.
- **3D movement in every part**, but the words in a chat stay still.
- Before choosing any new look, show Dhruv a small preview and ask.
- Ideas came from lio.studio (roadmaps) and www.dapan.es (chessboard). Our art is our own. Never copy theirs.

Dhruv said "use your favourites", so: beagle A (clean dots), Drafts B (floating blocks).

The big 3D scenes are true 3D, drawn as dots by the graphics chip (`src/dots/`). Things learned:

- A fully solid panel over such a canvas can hide the wrong half of it (keep the panel at opacity .998, or beside the canvas).
- On a slow phone the app uses bigger and fewer dots by itself. Without 3D support, the names still show and still open.
- Things that move past the edge of the screen can make the whole page wider, and then buttons sit in the wrong place. Clip them.
- Each scene is made once and kept, and gets ready quietly a few seconds after the app opens.

## Motion rules

- All timings are in one file (`design/motion.js`).
- App opening: under 1.2 s, once per launch, a tap skips it. Finishing a task: under 1.2 s, one burst.
- Opening an agent: 300 ms, its logo grows into the chat header and shrinks on the way back.
- Button press 120 ms. Bottom menu 150 ms or less. No animation on typing or scrolling.
- "Thinking...": the agent's own logo turns, and stops when the answer arrives. Shared work: a small capsule moves along a strip.
- Built: a new roadmap flies into the orbit and its line draws itself, the path draws itself the first time, the rocket flies to the next day, skill cards turn over, the beagle hops (a second tap skips the hop).
- Still to build: the robot waves after missed days.
- Animate only position, scale, rotation and opacity. (The dots are drawn on a canvas by the graphics chip.)
- One looping animation at a time. Pause when hidden or off screen. Motion never blocks a tap.
- **Calm mode** (a switch, and the phone's reduced-motion setting): simple fades only.
- Goal: 60 frames a second on a mid-range Android. Test with the processor slowed 4 times and report honestly.
- Working screens come before animation. Short on time: skip extra motion, not features.

## Content rules

- **Never invent video links, PYQs or syllabus topics. If something is missing, ask Dhruv.**
- Sample content is always marked "Sample". Study uses "Your subject" and "Unit 1" until the real syllabus arrives.
- A topic without a checked video shows an "Add video link" button.
- Simple English. Missed days get a kind message and a new plan that starts with revision. No guilt.
- Easy day: about 10 minutes. Free day: harder, 45 minutes for now (a guess Dhruv can change). Both show one task.

## Technical rules

- Stage 2 uses React and Vite, as an installable web app (PWA) with its own icon.
- Keep these in separate files: sample answers, AI router, saving, motion timings. Easy to add Supabase, n8n and Capacitor later.
- Ticks, chats, settings and skill edits stay after a refresh.
- Design these states too: empty, loading, error, offline, "free limit reached, using backup model".
- **Never put passwords or API keys in the app code. In Stage 3, keep them on the server side.**
- It must be free. If something cannot stay free, tell Dhruv first. Check official pages for limits before choosing.
- Not included: the five Instagram channels, Telegram, WhatsApp, other users, payments.

## All screens (for Stage 2)

1. **Home:** greeting, Today panel (a separate piece, so it can be a widget later), six agents, "Ask anything" (opens Assistant with the message sent).
2. **Agent chats:** Research, Study, Coding, Planning, Content, Assistant. Back button, two example questions, a label for agent and model, a strip for shared work.
   Study adds syllabus units, PDF upload, PYQ analysis. Content adds topic research, scripts and captions that continue older videos, a box for YouTube links to study a style, animation prompts.
3. **Roadmap:** type a goal, get a 30-day orbit path that becomes a course. Starts with GENAI.
4. **Topic page:** one best video, tick box, practice questions, a place for doubts.
5. **Missed days.** 6. **Skills:** Simple explainer, Episode script, Stickman animation; open and edit. 7. **Settings:** look, motion, reminders, connections marked "Coming later".

## The app files

React and Vite, plain JavaScript. The app lives in `src/`. The approved Stage 1 design stays in `design/`, as a reference only.

| Place | What it holds |
| --- | --- |
| `src/styles/tokens.css` | colours and fonts |
| `src/motion/` | `timings.js` (all timings), Calm mode, the logo that flies into a chat |
| `src/ai/router.js` | every question goes through here, with its skill. Stage 3 changes this file to call our own server |
| `src/ai/skills.js` | every skill: its words and two examples |
| `src/ai/samples.js` | all sample words and sample answers |
| `src/data/saving.js` | the only file that knows where things are saved. Supabase goes here in Stage 3 |
| `src/data/store.js`, `convert.js`, `files.js` | what the app remembers, how old saved data is updated, and files kept on the phone |
| `src/home/` | Home, and the robot with its orbit (`scene.js`, `painter.js`, `face.js`) |
| `src/agents/` | the general chat box under an agent's options |
| `src/add/` | the box for every prompt (`PromptBox.jsx`) with its plus, the rows of added things, and their rules (`items.js`) |
| `src/chat/` | one chat screen for all agents and skills, plus the Study panels |
| `src/dots/` | draws a 3D scene as dots: `halftone.js` (drawing), `stage.js` (loop, fingers, Calm mode), `shapes.js` |
| `src/roadmap/` | the orbit of all roadmaps (`RoadmapList.jsx`, `orbit.js` moves it, `shapes.js` and `sheet.js` make the logos 3D), `logos.js` (all logos and the words that pick them), the two panels, the path, the links, and the 30-day plan rules (`plan.js`) |
| `src/drafts/` | the board (`board.js` moves the beagle, `world.js` is its shape), Skills, Chat history, Past work |
| `src/ui/` | menu, panels, notes, screen changes, and `GrowBox.jsx` (the typing box) |
| `tools/make_icons.cjs`, `make_face.py` | make the app icons and the dots of the robot head |

## Commands

- `npm run dev` to work on it, `npm run build` to build it.
- `npm test` checks the plan rules, links, skills and old saved data.
- `npm run build && npm run preview`, then `node tests/taps.cjs` taps through the whole app at four phone sizes. Run it before every save.
  Name some parts to run only those, for example `node tests/taps.cjs drafts 360x640`. Two halves can run at the same time.
- `npm run build:page` makes a version for the private Claude page (it cannot be installed as an app).

## Where it runs

- Host: Render, a free static site, chosen by Dhruv. Workspace "Dhruv's workspace", site name `chela-orbit`.
  Build command `npm ci --include=dev && npm run build`, folder `dist`, branch `claude/jolly-galileo-fqfg7e`.
  **Not created yet:** the code is private, so Dhruv must first let Render read this repository on GitHub.
- Until then, Dhruv tries the app on the private Claude page "Chela preview".

## Things to remember

- Saved data is under `chela.v1`, now version 2. Keep old saved data working when you change its shape (`convert.js`).
- Only `http` and `https` links are kept (`cleanLink` in `plan.js`), and they open with `rel="noopener noreferrer"`.
- Every place where Dhruv writes a prompt uses `PromptBox`, so it always has the plus. Added things are `items` on a chat's turn, a work and a plan. The file itself is in IndexedDB under the same id.
  At most 10 things in one prompt and 200 MB for one file (our own choice, check it against the free limits in Stage 3).
- The private preview page cannot save or download files. The real app can.
- Every box for longer text is a `GrowBox`: a full line goes to a new line and the box gets taller, upwards. Never let text slide sideways.
- Do not use the browser's own `<form>`: a locked page (like the private preview) blocks it, and the button then does nothing. Use `src/ui/Form.jsx`.
- Put braces around `scrollTo` inside a React effect. New Chrome returns a value that React mistakes for a clean-up step.
- Real words the user types (subject, units, PYQs) are used as they are. Never add topics to them.
- The app link is public but not listed anywhere. No personal data is in the code. Login comes in Stage 3.
