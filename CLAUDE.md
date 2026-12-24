# Chela: rules for every session

Chela is a free personal AI app for one person, Dhruv, an engineering student who also makes educational videos.
It is used mostly on an Android phone. It is for "lazy ambitious people": **one small task, never a long list.**

Dhruv does not code. **Use very simple words. Ask before moving ahead. Give one step at a time.**

## Sections

The work is split into sections. Dhruv stays in one chat and picks a section there. Each section has its own notes.

| Section | What it is for | Its notes |
| --- | --- | --- |
| **Design** | how Chela looks and moves | `.claude/skills/chela-design/SKILL.md` |
| **App** | what the screens and buttons do | `.claude/skills/chela-app/SKILL.md` |
| **Backend** | saving, login, the real AI, hosting | `.claude/skills/chela-backend/SKILL.md` |

- Dhruv picks one by starting a message with its name ("Design: make the eyes bigger"), or with `/chela-design`.
  **Read that section's notes before you answer or change anything**, and stay in that section until Dhruv names another one or says "Main".
- Start the first answer in a section with its name in bold, so Dhruv sees where they are.
- **Change only what belongs to that section.** If the job also needs another section, read those notes too and say so in one line. If it would change how something in another section looks or works, ask first.
- No section named: choose the one that fits, read its notes, and say which one in a few words. Never ask Dhruv to write it again.
- "Main" is for everything else: the plan, approvals, and questions about the whole app.
- **A new section:** when Dhruv says something like "New section: Videos", make `.claude/skills/chela-videos/SKILL.md` with the same parts as the others (what it is for, rules, files, things learned), move the notes that belong there, and add a row to this table. If it is not clear what belongs in it, ask one short question.
- After a change, keep that section's notes true. Rules for all sections stay in this file.

## Where we are

The full step list is in `PLAN.md`. Tick things off there as they are finished.

- [x] Stage 1: design, in `design/`. Approved and saved to `main`.
- [x] Stage 2A: the first working app with the new look. Approved and saved to `main` on 23 December 2026.
      Live at https://chela-orbit.onrender.com since 24 December 2026.
- [x] Roadmaps as one connected orbit, a whole prompt for each roadmap, and typing boxes that grow upwards.
      Approved and saved to `main` on 23 December 2026.
- [x] A plus in every prompt box (photo or video, document, link). Approved and saved to `main` on 23 December 2026.
- [ ] Stage 2B: everything else. **Ask Dhruv before starting.**
- [ ] Stage 3: Dhruv said "connect" on 24 December 2026, **for login only**. Login is approved and saved to `main` on 24 December 2026.
      Online saving: Dhruv said "Yes, start saving" on 24 December 2026. Built and tested on the work branch, **not live: it waits for Dhruv's yes**.
      The real AI (one agent at a time) and n8n each need their own go-ahead.

Do not start a stage before its go-ahead. After each approved stage: save to `main` and say in simple words what changed.
Close to a usage limit: stop at a safe point and write what is left here.

## Rules for all sections

- Simple English. One small task at a time. No guilt.
- **Never invent video links, PYQs or syllabus topics. If something is missing, ask Dhruv.** Sample content is always marked "Sample".
- **Never put passwords or API keys in the app code.** No personal data in the code.
- It must be free. If something cannot stay free, tell Dhruv first.
- Before choosing any new look, show Dhruv a small preview and ask.
- Ticks, chats, settings and skill edits stay after a refresh, also after an update.
- Keep these in separate files: sample answers, AI router, saving, motion timings.
- Nothing goes to `main` before Dhruv says yes. **`main` is the live app:** Render puts every save on `main` online by itself.
- Not included: the five Instagram channels, Telegram, WhatsApp, other users, payments.

## Commands

The app is React and Vite, plain JavaScript, in `src/`.

- `npm run dev` to work on it, `npm run build` to build it.
- `npm test` checks the plan rules, links, skills, added things, old saved data and online saving.
- `npm run build && npm run preview`, then `node tests/taps.cjs` taps through the whole app at four phone sizes. Run it before every save.
  Name some parts to run only those, for example `node tests/taps.cjs drafts 360x640`. Two halves can run at the same time.
- `npm run build:page` makes a version for the private Claude page "Chela preview", where Dhruv tries the app.
