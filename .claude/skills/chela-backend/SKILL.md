---
name: chela-backend
description: The Backend section of Chela. Use for what happens behind the screens - saving, files on the phone, login, Supabase, the server, API keys, the real AI models and their free limits, n8n, reminders, hosting on Render, the preview page. Use it when Dhruv writes "Backend".
---

# Backend section

What happens behind the screens: saving, login, the real AI, and where Chela runs.

**Most of this is Stage 3. Plan and explain it any time, but connect nothing before Dhruv says "connect".**

## How it works today

- Everything is saved on the phone only. There is a login (see below), but no online saving and no real AI yet.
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
- The preview page has no login (`__NO_LOGIN__` in `vite.config.js`).
- `node tests/taps.cjs door staying link` tests it with a pretend Supabase. All other tests start logged in.

## Supabase

- Project "Chela", free plan, in Frankfurt. Its address and publishable key are in `src/login/keys.js`.
- Claude can work in it with the Supabase connector. It cannot change the login settings there (sign-ups, Site URL): Dhruv does those.
- One table, `saved`, empty and not used yet. Only the owner of a row can see or change it. A copy of the rules is in `database/saved.sql`.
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
| `src/data/saving.js` | the only file that knows where things are saved. Supabase goes here in Stage 3 |
| `src/data/store.js`, `convert.js` | what the app remembers, and how old saved data is updated |
| `src/data/files.js` | files kept on the phone |
| `src/ai/router.js` | every question goes through here, with its skill and added things. Stage 3 changes this file to call our own server |
| `vite.config.js`, `public/` | how the app is built and installed |
