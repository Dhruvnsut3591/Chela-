# The project map | 20 min | app
@goal You can open the repo, guess which folder holds a thing, and use the right name when you ask for a change.
@like A kitchen with labelled drawers. You do not remember every spoon. You remember that spoons are in the second drawer.

@vis folder_tree

## Where the lines of code are

@vis sizes | Counted from the project when this PDF was built. The tests are among the largest parts, which is a good sign.

## The most important files

| File | Its job | Read more |
| --- | --- | --- |
| `src/App.jsx` | Decides which screen you see | [[starting-up]] |
| `src/ui/route.js` | Remembers where you are, makes the back button work | [[starting-up]] |
| `src/data/store.js` | Holds everything Chela remembers | [[phone-memory]] |
| `src/chat/send.js` | Sends a question and saves the answer | [[router]] |
| `src/ai/router.js` | The one door every question goes through | [[router]] |
| `src/ai/skills.js` | The first words of all 20 skills | [[skills]] |
| `src/add/PromptBox.jsx` | The box for every prompt, with the plus | [[plus]] |
| `src/roadmap/plan.js` | The rules of 30 days | [[roadmaps]] |
| `src/dots/halftone.js` | Turns a 3D scene into dots | [[dots]] |
| `src/login/auth.js` | All login work | [[login]] |
| `src/data/online.js` | When to send things online | [[database]] |
| `src/data/things.js` | How two devices are joined | [[database]] |
| `database/saved.sql` | A copy of what is in the database | [[database]] |

## Notes that Claude reads

| File | What it holds |
| --- | --- |
| `CLAUDE.md` | Rules for every session, and where we are |
| `PLAN.md` | Every step, with ticks |
| `WHAT_I_WANT.md` | Your wishes and their status |
| `.claude/skills/chela-design`, `chela-app`, `chela-backend` | Longer notes for one section. Claude opens only the one it needs |

You start a message with "Design:", "App:" or "Backend:". That word tells Claude which notes to read. The files are why a new session knows your rules.

@code CLAUDE.md :: ^\| Section :: chela-backend :: The table that connects a section to its notes.

## Files nobody writes by hand

- `package-lock.json`: more than 6,000 lines. It lists the exact version of every library, so the app is built the same way each time. A program writes it.
- `dist/`: the packed app. Made by `npm run build`. It is not saved in git, because it can be made again.
- `node_modules/`: the libraries themselves. Also not in git.
- `src/home/face.js`: the robot's dots as compressed numbers, made by `tools/make_face.py`.
- `src/fonts/*.woff2` and the icons: finished files, not text.

The file `.gitignore` tells git which of these to leave out:

@code .gitignore :: . :: +6 :: Each line is a name git must ignore.

@miss
- Changing a file in `dist`. The next build throws it away.
- Deleting `package-lock.json` "because it is long".
- Learning file names by heart. Learn the folders. That is enough.

@do Without looking at the map, say which folder you would open for: a colour, a wrong tick on day 3, the words of a skill, the login page. Then check.

@subject **System design.** Cutting a project into parts with one job each is called **modularity**. OOP has a close idea with the name **encapsulation**: each part keeps its inside to itself and shows only what others need.

@interview "The project is split by job. Login, roadmaps, chats and saving each have their own folder, and the tests are among the largest parts. The rules for Claude are files in the same project, so every new session starts with them."

@quiz
? Which folder holds the rules of the 30 days?
= `src/roadmap`.
? What does the word "Backend:" at the start of your message do?
= It tells Claude to read the Backend notes and to change only that part.
? Why is `dist` not saved in git?
= It is made from the code by the build, so it can always be made again.
? Which file lists your wishes and their status?
= `WHAT_I_WANT.md`.
