# Who does what: you, Claude and the commands | 20 min | app
@goal You know your own job in this project, you can read the most common commands, and you have a short list for checking Claude's work.
@like A film set. The director does not hold the camera. But the director knows what a good shot looks like, says "again" when it is not, and signs off the final cut. You are the director.

@vis roles

## One change, from wish to phone

@vis work_loop | "Main" is the last step, because Render puts it online by itself.

## Words you will see when Claude works

| Word | Simple meaning |
| --- | --- |
| **Commit** | A saved point with a short note. Chela has 30 before this course |
| **Branch** | A copy where new work is tried. Ours has a long name that starts with `claude/` |
| **main** | The version you trust. It is also the live app |
| **Push** | Send your saved points to GitHub |
| **Merge** | Join a branch into main |
| **Terminal** | A window where you type commands instead of tapping |

## The commands, one by one

| Command | What it does | When |
| --- | --- | --- |
| `npm ci` | Installs exactly the libraries from the lock file | On a fresh copy |
| `npm run dev` | Starts the app for building. Changes show at once | While working |
| `npm run build` | Packs the app into the folder `dist` | Before testing and going live |
| `npm run preview` | Shows the packed app on this computer | To test the real thing |
| `npm test` | Runs 38 small checks | After every change |
| `node tests/taps.cjs` | A robot finger taps through the app at four phone sizes | Before every save |
| `npm run build:page` | Makes a version for your private preview page | When you should try something |
| `git status` | What has changed since the last commit? | Any time |
| `git commit` | Makes a saved point | When a small part works |
| `git push` | Sends it to GitHub | After a commit |

**npm** is the tool that installs libraries and runs these short names. The short names are defined here:

@code package.json :: "scripts" :: ^  }, :: On the left the name, on the right what really runs.

## Settings that decide how far Claude may go

- **Plan mode:** Claude shows a plan and waits. Best for anything big.
- **Accept edits:** Claude may change files without asking each time. Your work branch protects the live app.
- **Connectors:** they let Claude reach Render or Supabase. Useful, and powerful. You may remove one when the job is done.

@note The Supabase connector is still on, because you chose to keep it for now. While it is on, whoever uses this Claude account could reach your Chela database through Claude.

## How to check Claude's work

1. **Did it say what it did not test?** A good report has that line. For example: "I have not tested on a real phone."
2. **Do the tests pass?** Ask for the number. Today it is 38 and the tap test.
3. **Look at the picture**, light and dark.
4. **Try the one thing** you asked for, on your phone. Then try to break it: long text, no internet, tap twice.
5. **Check something old.** Did your last roadmap survive?
6. **Read the list of changed files.** A colour change should not touch `login`.

If one answer is no, do not say yes yet.

@miss
- Saying yes because the message sounds sure. Sure and right are different.
- Working on the app in two chats at once.
- Asking Claude to type your password. It must not, and it will say no.

@do Open the last message of your Claude Code chat. Go through the six checks. Which ones can you tick from the message alone, and which need your phone?

@subject **Git.** Commit, branch, push and merge are the core of every Git course. The other half of this lesson, who decides and who checks, belongs to software engineering.

@interview "In this project I decide and Claude Code builds. I say what I want, try the result and say yes or no. New work stays on a separate branch, and nothing goes to `main`, the live app, without my yes."

@quiz
? What is your job in this project?
= Decide what to build, answer questions, try it, and say yes or no.
? What is the difference between a branch and main?
= A branch is for trying. Main is the trusted version, and it goes live by itself.
? What does `npm test` do?
= It runs small automatic checks of the rules. Today there are 38.
? Name two checks you do before saying yes.
= For example: try it on your phone, and check that old data is still there.
