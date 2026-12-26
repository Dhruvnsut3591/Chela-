# Your doubts, answered | 25 min | app
@goal You have a clear answer to every doubt you raised in both chats, with today's facts.
@like Questions at the end of a lecture. The ones you were shy to ask are often the ones everybody has.

@vis doubts | Your questions fall into three groups.

## About the idea

**Can I use my ChatGPT or Claude account inside my own app?** No. Apps talk to AI through an API, which is separate. Gemini, Groq and OpenRouter have free plans for that.

**Can my app have real widgets?** Not as a web app. Later, Capacitor can wrap Chela as an Android app, and then yes ([[app-kinds]]).

**Do I need n8n, or a separate "automation system"?** Not for questions and answers. That is one small part of the backend, like a switchboard. n8n is for work that starts by a clock, such as a reminder at 7 am. You wanted to learn it, so it stays in the plan.

**Is there one repo or router that gives free access to all models?** Such programs exist, but they give no access by themselves. You still need your own key from each company. Never use a project that shares keys or asks for yours.

**Are we following ChatGPT's plan?** Yes: dashboard, six agents, router, models, automation, database. We changed the order, and we use React with Vite instead of Next.js, and no DeepSeek.

**Is the prompt good, or can it be better?** Say who you are, what must be on each screen, what must never happen, and a "done when" list. Your own final prompt was better than mine.

**Should I give it a design?** Yes. A picture says more than a page. And look at the first result before anything is built.

## About how it works

**In n8n I saw a second row. What did I do there?** You pressed Execute. The flow started, fetched the weather and wrote one row. The first row came from the test, the second from you. That is automation: one tap, three steps.

**What are Start, Get and Send?** Every automation has them. Two things can start it: you, or a clock.

**Is Chela really thinking?** Not yet. It waits 1.5 seconds and shows a sample ([[router]]).

**AI or rule?** Counting, dates and order: a rule. Understanding and writing: AI ([[roadmaps]]).

**If the database is done, will the app start working?** The database is the memory. Answers need two more parts: our server with the keys, and a model. Login had to come first, so nobody else can use up your limit.

**Do you want Blender?** No. The robot is already 3D and light enough for a phone.

**Can the screen update by itself when I add a roadmap?** Yes, and it does. The screen follows the data ([[tools]]).

**When does my Vultr credit end?** On 21 January 2027. Do not leave a server running after that. We do not need it now.

## About using it

**Where is "Add to Home screen"?** In the menu of the real Chrome app, not in an Incognito tab and not in a small browser inside another app. It may be called "Install app".

**Must I download Chela again after each change?** No. It updates by itself ([[run-and-publish]]). Only the Android version with widgets, much later, will be one new install.

**So Render picks up the change and then updates the app?** Exactly. Only changes on main.

**Claude did it too fast. What did it do?** It followed your stages: design, first app, new look, then login and saving. [[journey-1]] and [[journey-2]] tell the story.

**There is no "Auto confirm user" in Supabase.** That is fine. Your user was already confirmed.

**Supabase shows "All repositories". Is that right?** It is safer to choose only `Chela-`, and you did. Login does not need this link at all.

**In which stage are we?** Stage 3 has begun: login and online saving are done. Real AI is next. Stage 2B is waiting.

## A real example of a doubt that improved the app

You sent a picture of your phone's storage: almost full. That led to one line that asks the phone to protect Chela's data:

@code src/main.jsx :: ^// Ask the phone :: ^navigator :: A question about your phone became a safety feature.

@miss
- Keeping a doubt to yourself. Several good changes in Chela began with one.
- Asking "why?" without showing where. Add the lesson number, the screen or the file.
- Trusting an old answer. Limits and prices change. Ask again before you depend on them.

@do Write down one doubt that this course has not answered. Ask it in your next chat, and add: "I am at lesson [[#doubts]] of my course."

@subject **Closest subject: system design.** Most of these questions ask "why this way, and not another way?" That is the main question of system design. Good ones to practise are "API or subscription?" and "web app or Android app?"

@interview "Some good changes in my project began with a question. I sent a picture of my phone storage, which was almost full. That led to one line of code that asks the phone to protect the app's data."

@quiz
? Why did login come before the real AI?
= Because the link is public. Without a login, a stranger could use up your free limit.
? What two things can start an automation?
= You, or a clock.
? Do you download Chela again after an update?
= No. It updates by itself.
? What is missing for real answers, now that the database works?
= Our own server that holds the keys, and a connected AI model.
