---
name: chela-backend
description: The Backend section of Chela. Use for what happens behind the screens - saving, files on the phone, login, Supabase, the server, API keys, the real AI models and their free limits, n8n, reminders, hosting on Render, the preview page. Use it when Dhruv writes "Backend".
---

# Backend section

What happens behind the screens: saving, login, the real AI, and where Chela runs.

**Most of this is Stage 3. Plan and explain it any time, but connect nothing before Dhruv says "connect".**

## How it works today

- Everything is saved on the phone first, and a copy goes online (see "Online saving"). There is a login. There is no real AI yet.
- Saved data is under `chela.v1`, now version 2. Keep old saved data working when you change its shape (`convert.js`).
- Files (study PDFs, and what Dhruv adds with the plus) are in the phone's own file store, IndexedDB `chela-files`, version 2. An added file has the same id as its item.
  Files that nothing uses any more are taken out after a day.
- At most 10 things in one prompt and 200 MB for one file. This is our own choice: check it against the free limits in Stage 3.
- Every question goes through `src/ai/router.js`. Today it gives sample answers.

## Safety and money

- **Never put passwords or API keys in the app code. In Stage 3, keep them on the server side.**
- It must be free. If something cannot stay free, tell Dhruv first. Check official pages for limits before choosing.
- The app link is public but not listed anywhere. No personal data is in the code. Login comes in Stage 3, before any real AI.

## Login (approved and live since 24 December 2026)

- Email and password with Supabase. No "Create account". Dhruv makes the only user in Supabase, and new sign-ups are turned off there.
- The page (`src/login/Login.jsx`) works like Gmail's, as Dhruv asked: email, Next, password. Chela's own robot and colours, never Google's logo.
- It uses the browser's real `<form>`, so the phone can save the password. This is the only place for one.
- Login only sits in front of the saved things. Logging out, or being offline, never deletes or locks away anything on a phone that was logged in before.
- Only the publishable key may be in the app. Fingerprint login (passkeys) is still experimental at Supabase: maybe later.
- Free Supabase projects pause after about a week of little use. Then the login server does not answer.
- **Only a clear "no" from Supabase logs a phone out** (`REAL_NO` in `src/login/words.js`). No internet, a paused project, a busy server or a changed key keep Chela open.
- The email link for a new password goes to the Site URL set in Supabase. Supabase's own emails: about 2 an hour, only to Dhruv's own Supabase email.
- The preview page has no login and no online saving (`__NO_LOGIN__` in `vite.config.js`).
- `node tests/taps.cjs door staying link` tests it with a pretend Supabase. All other tests start logged in.

## Online saving (built and tested on the work branch, not live: it waits for Dhruv's yes)

- **The phone comes first.** Chela never waits for the internet. The online copy follows about 3 seconds after a change,
  when the app opens or comes back, when the internet comes back, and before a log out.
- Online: roadmaps, ticks, links, chats, finished work, skill edits, study words and settings.
  Not online: photos, videos, PDFs, their tiny pictures, and half-typed words. Dhruv said yes to this.
- `src/data/things.js` cuts everything into small named things (`plan:ID`, `chat:ID`) and joins two devices. It has no internet inside, so it is easy to test.
- `state.sync` remembers what is online. It is saved together with the rest, so the two can never disagree.
- Joining: the newest wins, but ticks, links and chat messages from both are kept. What a phone had before online saving came always wins there.
- **A missing row is never a delete.** Only `{ gone: true }` is. If the online copy is empty or old, the phone sends everything again.
- Change data in the app only with `setState`. It writes down the time of a change. `takeOnline` is only for what comes from online.
- Seven daily copies are in `saved_days`. The app has no button to bring one back: Claude can do that when Dhruv asks.
- If the shape of saved data changes, old rows online must still work too.
- Tests: `tests/saving.test.js` (rules, and random changes on three devices) and `node tests/taps.cjs online` (two pretend phones). `tests/pretend.js` is the pretend online copy: keep it the same as `sync_saved`.

## Supabase

- Project "Chela", free plan, in Frankfurt. Its address and publishable key are in `src/login/keys.js`.
- Claude can work in it with the Supabase connector. It cannot change the login settings there (sign-ups, Site URL): Dhruv does those.
- Two tables, `saved` and `saved_days`, and one function, `sync_saved`. Only the owner of a row can see or change it. An exact copy is in `database/saved.sql`.
- Every new table needs the same lock: turn on row level security, take rights away from `anon`, add an owner rule, and test it with two pretend users.
- Never look at Dhruv's own user more than needed, and never change it. Delete pretend users after a test.

## Stage 3, in this order

1. Login, so only Dhruv can use it. Then, with its own yes, Supabase to save online.
2. The real AI, one agent at a time. The router sends each question to the best free model, with a backup model when a free limit is reached.
3. n8n for reminders and background work.
4. Later: Capacitor, to turn the web app into an Android app with widgets.

## Where it runs

- An installable web app (PWA), made with React and Vite, plain JavaScript.
- **Live at https://chela-orbit.onrender.com** since 24 December 2026. Host: Render, a free static site. Workspace "Dhruv's workspace", site name `chela-orbit`.
  Build command `npm ci --include=dev && npm run build`, folder `dist`, branch `main`. **Never make a second site.**
- Render puts every save on `main` online by itself, about a minute later. So `main` only gets work that Dhruv said yes to.
- The private Claude page "Chela preview" (`npm run build:page`) is for trying new things before `main`. It cannot be installed, cannot download files, and cannot talk to other servers, so login cannot work there.
- The live app and the preview page each keep their own saved things. Nothing moves between them.

## Files

| Place | What it holds |
| --- | --- |
| `src/login/` | `Door.jsx` shows the app or the login. `auth.js` does the login work, `words.js` the messages, `keys.js` the address and publishable key |
| `database/saved.sql` | a copy of what is in the database |
| `src/data/saving.js` | saving on the phone |
| `src/data/online.js`, `things.js` | online saving: when to send, and how two devices are joined |
| `src/data/store.js`, `convert.js` | what the app remembers, and how old saved data is updated |
| `src/data/files.js` | files kept on the phone |
| `src/ai/router.js` | every question goes through here, with its skill and added things. Stage 3 changes this file to call our own server |
| `vite.config.js`, `public/` | how the app is built and installed |
