# Our choices: the tools inside the app | 25 min | app
@goal For each tool inside Chela you can say what it is, why we took it, what else exists and what is not so good about it.
@like A kitchen. You can cook with only fire and a pan, but a pressure cooker saves time. Every machine also takes space and must be cleaned. A tool is worth it when it saves more than it costs.

A **library** is code that other people wrote and share, so we do not write it again. A **framework** is a bigger library that also decides how you organise your work.

@vis inside_tools | Each layer stands on the one below it.

## React: keeps the screen and the data the same

**What it is.** React lets us describe a screen once, for any data. When the data changes, React changes only the parts that differ.

**Why we chose it.** Your prompt asked for "React with Vite". Our chat gave the reason: it is simpler than Next.js and easier to turn into an Android app later.

**Alternatives.** Next.js (in ChatGPT's plan), Vue, Svelte, or no library at all.

**Downsides.** React has its own rules, and breaking them makes odd bugs. We met one with `scrollTo` (see [[bugs]]).

## Vite: the workshop

**What it is.** While we build, Vite shows changes at once. At the end it packs almost 90 files into a few small ones. That packing is called a **build**.

**Why.** Fast and simple. **Alternatives.** Next.js has its own, Webpack is older. **Downside.** One more tool with updates to follow.

## PWA: a website you can install

**What it is.** PWA means Progressive Web App. It has an icon, opens full screen and works offline. A small plugin named `vite-plugin-pwa` adds this.

@code vite.config.js :: VitePWA\({ :: display: :: `registerType: 'autoUpdate'` is why your phone gets new versions by itself.

**Why.** Free, no app store, and it matched ChatGPT's plan. **Alternatives.** A native Android app, or a normal website. **Downside.** It cannot put widgets on your home screen. That needs Capacitor later.

## Plain CSS instead of Tailwind

**What it is.** We write the styles ourselves. **Why.** Your design is custom, so ready-made classes help little. **Alternative.** Tailwind, from ChatGPT's plan. **Downside.** We must keep names tidy. Once, a style named `.step` was used in both the chats and the login page.

## Our own dot drawings with WebGL

**What it is.** **WebGL** lets a web page use the phone's graphics chip. Our robot, planets and beagle are drawn this way, with no 3D library.

**Why.** Round dots drawn one by one dropped to about 41 to 47 frames a second in a test. Moving them to the graphics chip brought back 56 to 60. **Alternatives.** Three.js, a video, or Blender. You asked about Blender. The answer was no: the robot was already 3D and light. **Downside.** This is the hardest code in the project.

## Small helpers

| Tool | Job | Note |
| --- | --- | --- |
| `@supabase/auth-js` | Talks to the login service | The only library besides React that your phone loads |
| Prettier | Keeps all code in the same tidy style | Used while building, not in the app |
| Playwright | A robot finger that taps through the app | Used for tests, see [[run-and-publish]] |
| Node.js 22 | Runs JavaScript outside the browser | Needed for building and tests |
| Geist and Atkinson | Fonts for titles and for reading | Both free, stored in the project |

@code package.json :: "dependencies" :: ^  } :: The whole list of libraries that reach your phone. Three names. A short list means fewer things that can break.

@miss
- Choosing a tool because it is famous. Ask: which problem does it remove for us?
- Adding a library for one small thing. We drew our own icons and forms for that reason.
- Changing tools in the middle without a strong reason.

@do Pick one tool from this lesson. Explain it to yourself in three sentences: what, why, downside. Do not look.

@subject **System design.** Every tool is a **trade-off**: you gain one thing and pay with another. That is why this lesson names a downside for each tool. In an interview, always say both sides.

@interview "My app uses React with Vite, because that is simpler than Next.js and easier to turn into an Android app later. Only three libraries reach the phone. The downside is that some parts had to be written for this project, and the dot drawings are the hardest code in it."

@quiz
? What problem does React solve?
= It keeps the screen the same as the data, and changes only what differs.
? Why did we not use Next.js?
= Plain React with Vite is simpler and easier to turn into an Android app later.
? What does a PWA give you, and what can it not do?
= An icon, full screen, offline use. It cannot make home screen widgets.
? Why does the drawing use the graphics chip?
= Drawing dots one by one was too slow. The chip draws them all together.
