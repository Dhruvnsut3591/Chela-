# Our choices: the services around the app | 25 min | app
@goal You can explain what each outside service does for Chela, why we took it, and what happens if it stops.
@like Renting instead of building. You do not dig a well to open a tea stall, you use the city's water. A service is a finished thing that another company runs for you.

@vis services | Solid boxes work today. Dashed boxes come later.

## GitHub: every version, kept safely

**What it is.** A website that keeps a project and its whole history. The history is made by a program called **git**.

**Why.** Free, and both Claude Code and Render can read it. **Alternatives.** GitLab, Bitbucket. **Downside.** You must give each service permission. You limited both Supabase and Claude to one repo, which is the safe way.

Your project is a private **repo** (repository) named `Chela-`. The dash at the end is only part of the name.

## Render: shows the app to your phone

**What it is.** A **host**. Chela is a **static site** there: finished files, no program running for you.

**Why.** You chose it from two options on 23 December. It is free for static sites and Claude could reach your Render account. **Alternatives.** Netlify, Vercel, Cloudflare Pages. **Downside.** The free plan includes [5 GB of traffic and 500 build minutes a month](https://render.com/hosting/static-sites). For one person that is plenty.

## Supabase: login and database

**What it is.** A company that gives you a ready database, called **PostgreSQL**, with a login service in front of it.

**Why.** It was in both plans from the first day, it is free to start, and it can lock each row to its owner. **Alternatives.** Firebase, or your own server. **Downsides.** A free project [pauses after a week of little use](https://supabase.com/pricing). It has no automatic backups on the free plan, so Chela keeps seven daily copies itself.

## Claude Code: writes the code

**What it is.** Claude working in your repo: it reads files, writes code, runs tests. **Why.** It comes with the Claude plan you use. **Alternatives.** Google Antigravity was suggested on 22 December, when we were unsure whose account it was. **Downside.** It can be wrong. That is why you check.

## Planned, but not connected

| Service | Job | Why this one | Catch |
| --- | --- | --- | --- |
| Gemini | First choice for answers | Has a free plan, reads PDFs | Low daily limit |
| Groq | Backup | Fast, free plan | 100 requests a day for each model, reported in December |
| OpenRouter | Second backup | Many models behind one key | 50 free requests a day |
| n8n | Reminders, work in the background | You want to be an orchestrator. You already built one flow | Its own cloud is paid after a trial |
| Capacitor | Turns the web app into an Android app with widgets | Reuses all our screens | Needs new code for widgets |

## Not used, on purpose

- **DeepSeek:** its chat is free, its API is not.
- **WhatsApp and Telegram bots:** left out by you.
- **Vultr:** you have a free credit that ends on 21 January 2027. We do not need a rented computer now.

@code src/login/keys.js :: export const PLACE :: export const KEY :: The two values Chela needs to find Supabase. They are hidden in this course. The publishable key may be seen by anyone, because it opens nothing by itself.

@miss
- Giving a service access to **all** your repos. Choose only the one it needs.
- Forgetting that free plans change. Check the official page before you depend on a limit.
- Putting a secret key where the publishable key goes. [[security]] explains the difference.

@do Draw five boxes: GitHub, Render, Supabase, Claude, your phone. Draw an arrow for each thing that really moves between them, and write on the arrow what moves.

@subject **System design.** One part of system design is choosing what to build and what to rent. A finished part that another company runs for you is called a **managed service**. For each one, ask what happens when it stops.

@interview "My project uses GitHub for the code, Render for hosting and Supabase for login and data. All of them had to be free, because that was a fixed rule of the project. The price is that a free Supabase project pauses after about a week of little use, so the app is built to keep working from the phone."

@quiz
? If Render stops for an hour, can you still open Chela on your phone?
= Yes. A copy is on your phone. You only cannot install it fresh or get a new version.
? What do we use Supabase for?
= Login, and a locked online copy of your things.
? Why is DeepSeek not in our plan?
= Its API is not free.
? What is the catch with a free Supabase project?
= It pauses after about a week of little use, and it has no automatic backups.
