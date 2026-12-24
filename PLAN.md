# Chela: the plan

Last updated: 24 December 2026

**Now:** you approved the new look, and it is saved to the main branch. **Next is Stage 2B, when you say go.**

## Our sections

Write the name first, then what you want. Example: "Design: make the robot's eyes bigger".

| Section | What it is for |
| --- | --- |
| **Design** | How Chela looks and moves |
| **App** | What the screens and buttons do |
| **Backend** | Saving, login, the real AI, hosting |
| **Main** | Everything else: the plan, a yes, a question |

To add one, write "New section:" and its name.

## What changed from the first plan

| First plan | Now |
| --- | --- |
| Retro matchbox look, cream and marigold | Futuristic look made of dots, near black or pale grey, with teal |
| Drawn robot | Clean robot head made of neat rows of dots |
| Six badges on Home | Tap the robot and six agents open in a 3D orbit. Tap an agent and its small dots open |
| Flat logos | 3D logos you can spin with your finger |
| Separate page for motions | The motions are inside the app. Calm mode is behind the small icon at the top right of Home |
| Today panel and "Ask anything" on Home | Home is only the robot. The day's task is inside each roadmap |
| One roadmap | Up to 11 roadmaps, joined in one 3D orbit. Each has its own logo |
| Skills in the menu | Drafts: skills, chat history and past work |

These stayed the same: one small task, Easy or Free day, three menu buttons, and nothing invented.

## Stage 1: design (approved)

- [x] Home, Study chat and Roadmap, in dark and light
- [x] Three motions to try: app opening, finishing a task, opening an agent
- [x] Full or Calm motion, and Light or Dark look
- [x] Six pictures in `design/screenshots/`
- [x] Rules for later sessions in `CLAUDE.md`
- [x] You looked at the design
- [x] You said "approved"
- [x] Saved to the main branch

## Stage 2A: the first working app (ready for you to check)

- [x] Choose a free place to host it. You chose Render
- [x] Home, Study chat, Roadmap and the bottom menu, with sample answers
- [x] A simple Assistant chat, because "Ask anything" needs it
- [x] Ticks, chats and settings stay after a refresh
- [x] App icon, and it opens without internet
- [x] Chela is online: https://chela-orbit.onrender.com (24 December 2026)
- [x] You tried it on the preview page, and asked for the changes below

## Stage 2A, second round: the new look

- [x] Look at the two websites you sent, for ideas only
- [x] Moving samples: 3 beagles, 2 Drafts boards, 2 Roadmaps pages (picture in `design/look2/choices.png`)
- [x] You said "use your favourites": clean dots, floating blocks, one roadmap at a time
- [x] Home: only a bigger robot and the bottom menu. The day's task moves into the roadmap
- [x] Agents: small options on top, general chat below. Tapping an option opens a chat with that skill
- [x] Roadmaps: a page with all your roadmaps. Tapping one opens the spaceship path
- [x] A blog logo and a video logo on each day. You add the links
- [x] Drafts in place of Skills: skills, chat history and past work, on a chessboard with a dotted beagle that hops
- [x] 3D movement in every part. In chats, the words stay still
- [x] Full check, then update your preview page
- [x] You tried it and said "approve"
- [x] Saved to the main branch

## Stage 2A, third round: roadmaps in one connected orbit

- [x] 24 of our own logos in 3D dots. Chela picks one from the words in your goal, or uses its first letter
- [x] The Roadmap page shows only the animation: all roadmaps in one orbit, joined by a dotted line, nothing in the middle
- [x] A new roadmap flies in and joins the others by itself. When you delete one, the gap closes
- [x] Tap a logo for a small panel: today's task, Done, Change logo, Open roadmap
- [x] Full check, then update your preview page
- [x] You liked it and asked for two changes:
  - [x] Every typing box gets taller, upwards, when a line is full. Nothing slides sideways
  - [x] "+ New" has a whole prompt box. Chela finds the short name in it, and you can change both later
- [x] **You said yes**
- [x] Save to the main branch

## Stage 2A, fourth round: a plus in every prompt box

- [x] A plus in every chat and in the roadmap prompt: photo or video, document, link
- [x] What you add shows as small rows, stays after a refresh, and is sent with your words
- [x] Tap a sent photo or video to see it. Files that nothing uses any more are cleaned up by themselves
- [x] Full check, then update your preview page
- [x] **You said yes**
- [x] Save to the main branch

## Stage 2B: everything else

- [ ] Practice questions and doubts for each day
- [ ] Missed days, with a kind message and a new plan
- [ ] Settings
- [ ] Messages for empty, loading, error, offline and "free limit reached"
- [ ] The robot waves after missed days
- [ ] Full check, and a list of what does not work yet
- [ ] **Stop. You try it**

## Stage 3: the real AI (only after you say "connect")

- [x] Login first, so only you can use it (24 December 2026)
  - [x] A picture of the login page: email first, then password, like Gmail
  - [x] You make a free Supabase project
  - [x] You make your own user there
  - [x] You connect Supabase to Claude, so I can do more of the work
  - [x] The database is locked, and I tested the lock
  - [x] The login works, tested with old saved things and without internet
  - [x] You turn off new sign-ups in Supabase
  - [x] You add Chela's address in Supabase, for "Forgot password"
  - [x] You say yes, and it goes live (24 December 2026)
  - [x] You log in once on your phone. It works
- [x] Online saving (you said "Yes, start saving" on 24 December 2026)
  - [x] The locked place in Supabase, with seven daily copies
  - [x] Chela saves on the phone first, then online
  - [x] Tested with pretend users and two pretend phones, then deleted them
  - [x] You say yes, and it goes live (24 December 2026)
  - [x] You open Chela on your phone, and Settings says "Saved online"
- [ ] Check the free limits on the official pages, and tell you
- [ ] Connect one agent at a time, and test each one
- [ ] A backup model for when a free limit is reached
- [ ] Reminders and background work

Passwords and API keys will never be put in the app code.

## What I need from you, later

- Your real syllabus, for the Study agent
- Your PYQs, if you want them analysed
- Is 45 minutes right for a Free day? That number is my guess

## What may not stay free

I will check the official pages before we use any of these.

- **n8n:** its own cloud service is normally paid after a trial.
- **Supabase:** the free plan can pause if you do not use it for some days.
- **Free AI models:** they have daily limits, and some companies may use your messages to improve their AI.
