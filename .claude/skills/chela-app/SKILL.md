---
name: chela-app
description: The App section of Chela. Use for what the screens and buttons do - Home, agents, chats, prompts and the plus, roadmaps, the 30-day path, Drafts, skills, sample answers, Settings, missed days. Use it when Dhruv writes "App" or asks for a feature.
---

# App section

What you can do in Chela: the screens, the buttons and the words. How it looks is in the Design section. Saving, login and the real AI are in the Backend section.

## The screens now

- **Home:** only the robot and the bottom menu. No Today panel and no "Ask anything" box.
- **Agents:** Research, Study, Coding, Planning, Content, Assistant. The options are in 3D on top and a general chat box is below, on one screen. Tapping an option opens a chat that follows that skill.
  Four options do not open a chat: Planning's Roadmap and Today, Assistant's My skills and Ask anything.
- **Every chat** has a back button, two example questions, a label for the agent and model, and a strip when agents share work.
- **Study** also has syllabus units, PDF upload and PYQ analysis.
- **Roadmap tab:** only the animation. "New" is one of the spots in the orbit. No other text or buttons before a tap.
  - Tap a logo: it comes forward, and a small panel shows today's task, Easy or Free, Done, the prompt (tap to change it), Change logo and Open roadmap (the spaceship path).
  - Tap New and write a **whole prompt** (many lines). Chela finds a short name in it (`name.js`), and Dhruv can change the name. The plus turns into the matching logo, flies out and joins the others. The page updates by itself.
  - The prompt is saved as `plan.prompt`, for the real AI in Stage 3. Until then the days are samples, and the panel says so.
  - At most 11 roadmaps, so names stay easy to read and tap.
- **The path:** each day has a small blog logo and video logo. Dhruv adds the links.
- **Drafts** takes the place of Skills in the menu: Skills (open and edit), Chat history, Past work. Dhruv's own skills: Simple explainer, Episode script, Stickman animation.
- **Every prompt box** has a plus: photo or video, document, link.

## Still to build in Stage 2B (only after Dhruv says go)

1. Each day: one best video, tick box, practice questions, a place for doubts.
2. Missed days: a kind message and a new plan that starts with revision. No guilt.
3. Settings: look, motion, reminders, connections marked "Coming later".
4. Messages for empty, loading, error, offline, and "free limit reached, using backup model".

Later, with the real AI: scripts and captions that continue older videos, and a box for YouTube links to study a style.

## Content rules

- **Never invent video links, PYQs or syllabus topics. If something is missing, ask Dhruv.**
- Sample content is always marked "Sample". Study uses "Your subject" and "Unit 1" until the real syllabus arrives.
- Real words the user types (subject, units, PYQs) are used as they are. Never add topics to them.
- A topic without a checked video shows a button to add the link.
- Easy day: about 10 minutes. Free day: harder, 45 minutes for now (a guess Dhruv can change). Both show one task.

## Files

| Place | What it holds |
| --- | --- |
| `src/home/Home.jsx`, `src/agents/` | Home, and the general chat box under an agent's options |
| `src/chat/` | one chat screen for all agents and skills, plus the Study panels |
| `src/add/` | the box for every prompt (`PromptBox.jsx`) with its plus, the rows of added things, and their rules (`items.js`) |
| `src/roadmap/` | the page (`RoadmapList.jsx`), the two panels, the path, the links, and the 30-day plan rules (`plan.js`) |
| `src/drafts/` | Skills, Chat history, Past work |
| `src/ai/skills.js`, `samples.js` | every skill with its words and two examples, and all sample words and answers |
| `src/settings/` | the Settings panel, with Log out |
| `src/ui/` | menu, panels, notes, screen changes, and `GrowBox.jsx` (the typing box) |

## Things learned

- Every place where Dhruv writes a prompt uses `PromptBox`, so it always has the plus. Added things are `items` on a chat's turn, a work and a plan.
- Every box for longer text is a `GrowBox`: a full line goes to a new line and the box gets taller, upwards. Never let text slide sideways.
- Only `http` and `https` links are kept (`cleanLink` in `plan.js`), and they open with `rel="noopener noreferrer"`.
- Do not use the browser's own `<form>`: a locked page (like the private preview) blocks it, and the button then does nothing. Use `src/ui/Form.jsx`. Only the login page has a real one.
- Put braces around `scrollTo` inside a React effect. New Chrome returns a value that React mistakes for a clean-up step.
