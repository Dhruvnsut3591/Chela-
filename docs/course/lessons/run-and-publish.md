# Run, test, debug and publish | 25 min | app
@goal You can run Chela on your own laptop, read a test, find where a fault is, and explain how a change reaches your phone.
@like Cooking for guests. You taste while cooking, then once more before serving. If it is too salty, you ask at which step the salt went in.

## Run it on your laptop

You have never needed this, because Claude runs the app in its own workspace. But you can.

1. Install [Node.js](https://nodejs.org), version 22 or newer.
2. Install [Git](https://git-scm.com), or download the project from GitHub with **Code**, then **Download ZIP**.
3. Open a terminal in the project folder.
4. Type `npm ci` and wait.
5. Type `npm run dev` and open the address it shows, usually `http://localhost:5173`.

**localhost** means "this computer". Nobody else can open that address.

@note Not done yet by you. Your own login works there too, because it is the same database. So be careful: what you tick there is real.

## Two kinds of tests

**Small tests** check one rule each. This one guards the promise of one task a day:

@code tests/plan.test.js :: today stays on the finished day :: ^}\) :: `assert.equal(a, b)` means: these two must be the same, otherwise shout.

Read it aloud: before any tick, today is the first day (number 0, because programs count from 0). After ticking it on the 23rd, today is still 0. On the 24th it is 1.

**Tap tests** open the app in a pretend phone and use it. They also measure things a person forgets:

@code tests/taps.cjs :: ^// Anything too small :: ^// Anything too small :: Every button is checked: big enough, not cut off, not hidden.

| What the tap test checks | The rule |
| --- | --- |
| Phone sizes | Four, the narrowest is 360 wide |
| Buttons | At least 48 high |
| Text contrast | At least 4.5 to 1 |
| Special cases | No internet, no 3D, a locked page, an old browser, two phones |

## Debug: find the fault

**Debugging** means finding the cause of a bug. Four questions solve most cases:

1. **Where did it stop?** Use the trace from [[trace]].
2. **What changed last?** The history shows it.
3. **Does it happen in a fresh window?** If not, saved data is part of the cause.
4. **What does the console say?** In Chrome on a laptop, press F12 and open **Console**. Red lines are errors. Copy the first one.

## Publish

@vis publish

This happened three times on 24 December: the first version at 5:11 pm, login at 6:34 pm, online saving at 7:12 pm.

@code vite.config.js :: registerType :: workbox :: `autoUpdate` and the list of files to keep offline. The **service worker**, a small helper in the browser, takes care of both.

Nobody downloads Chela again. Open it with internet and the new version is fetched. Close it, open it again, and you see it.

## If a new version is bad

Every version is kept. Say: "Put the version before this one back." Going back is called a **rollback**. Your saved things are not part of the code, so they stay.

## Done, and not done yet

| Step | State |
| --- | --- |
| Runs, builds, passes all tests | Done |
| Online, installed on your phone | Done |
| You run it on your own laptop | Not done |
| Tests start by themselves on GitHub at every push | Not done. See [[git-in-a-team]] |
| An app file for Android (APK) | Not done. See [[app-kinds]] and [[stores]] |
| In an app store | Not planned |

@space A picture of the Chela icon on your own phone belongs here. I cannot take a photo of your phone. Take a screenshot of your home screen and paste it in.

@miss
- Testing only the new thing.
- Fixing the live app in a hurry. Go back first, then fix calmly.
- Copying the last red line of an error. The **first** one is usually the cause.

@do On your laptop, open Chela in Chrome, press F12, open **Application**, then **Local storage**. Find `chela.v1`. You are looking at your own tick, written as text. Change nothing.

@subject **Git** and **system design.** Going back to an older version is a Git skill. A fixed path from code to live app is called a **deployment pipeline**. Ours has one gap: the tests do not start by themselves on GitHub.

@interview "The project has 38 small tests, and a tap test that uses the app at four phone sizes. When a change reaches `main`, Render builds it and puts it online, and my phone updates by itself. What is still missing: the tests do not start by themselves on GitHub yet."

@quiz
? What does "localhost" mean?
= This computer.
? What does the small test about "today" protect?
= The promise of one task a day: a finished day stays "today" until tomorrow.
? How does a new version reach your phone?
= Main changes, Render builds it, and Chela fetches it the next time it opens with internet.
? The new version is bad. What do you do first?
= Go back to the version before, then look for the cause calmly.
