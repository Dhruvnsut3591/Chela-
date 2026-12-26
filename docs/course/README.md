# The Chela course

`Chela_Course.pdf` is the finished book. Everything else here is what it is made from. Nothing in this folder is part of the app.

## Last point read

| Source | Read up to |
| --- | --- |
| Planning chat, "Building a personal PWA with AI" (claude.ai) | Dhruv's request for version 1.1 and his "yes" to the plan, 26 December 2026, 16:03 IST |
| Claude Code chat where the app is built | Message 98, 24 December 2026, 19:17 IST: online saving is live, "Keep it for now" (the Supabase connector). Checked again 26 December: nothing newer |
| Git | Commit `939a969`, 24 December 2026, 19:11 IST (30 commits on `main`). Checked again 26 December: nothing newer |

Not readable: results inside folded "Ran a command" groups in the Claude Code chat. A few long early messages of the planning chat were read in shortened form.

## Update the course

The rule is in `WHAT_I_WANT.md`. In short:

1. Read everything after the points above: both chats, then `git log 939a969..main`, then the notes.
2. Change the lessons in `lessons/`. When the app starts to use an extra (called "Part B" in the rule), make that lesson teal: change `extra` to `app` in its first line, move its name in `course.json`, and add `@subject` and `@interview`.
3. New screens: `npm run build && npm run preview`, then `node docs/course/shots.cjs`. It uses a pretend login, never the real one.
4. Raise `version` and `date` in `course.json`. Add a line in `lessons/ZNEW.md`. Update `lessons/ZNOT.md`, `lessons/ZSRC.md`, `LESSONS.md` and the table above.
5. Build and look at every page.

## Build

```
pip install playwright pypdf
cd docs/course && python3 build.py
```

Needs Chromium for Playwright and `pdftotext` (poppler). The script stops or warns when a code piece is not found any more, a file name in a lesson does not exist, a quiz is not complete, or something is wider than the page. It hides the Supabase address and key by itself.

## Files

| File | What it is |
| --- | --- |
| `lessons/name.md` | One lesson each. The file name never changes |
| `lessons/START.md`, `GAP.md`, `Z*.md` | How to use it, the comparison before the other extras, the end parts |
| `course.json` | Title, version, date, and **the order of the lessons**. The numbers come from this order |
| `visuals.py` | All diagrams and charts. Numbers for charts come from the project |
| `images/`, `shots.cjs` | Real pictures of the app, and the script that takes them |
| `style.css`, `build.py` | The look, and the builder |

## How a lesson is written

First line: `# Title | 20 min | app` (or `extra`). Never write a lesson number by hand. `[[login]]` becomes "lesson 23" with a link, `[[#login]]` only the number. Then normal markdown (`##`, lists, tables, `**bold**`) and these blocks:

| Block | Use |
| --- | --- |
| `@goal`, `@like`, `@first`, `@note`, `@do` | Goal, everyday comparison, "read this first", note, exercise |
| `@app` | Extras only: does our app need it now, later or not at all? |
| `@subject`, `@interview` | Lessons about our app only: the CS subject, and two or three true sentences for an interview. "I decided" only where a chat shows it |
| `@need` | Words that get their own lesson later. A list, `- word: meaning` |
| `@miss` | Common mistakes, followed by a list |
| `@vis name`, then a bar and a caption | A diagram from `visuals.py` |
| `@shots name`, caption, then `x,y label` parts, `;;` between pictures | Pictures with numbered labels. x and y are percent |
| `@space text` | A labelled empty space for a picture we cannot take |
| `@code path :: start :: end :: caption` | Real code, cut from the current file. Start and end are search patterns |
| `@ex lang :: caption` ... `@end` | A made-up example. It is marked as not our code |
| `@quiz` | 3 to 5 lines with `? `, then the same number with `= ` |
| `@words` | Glossary list, `- word: meaning` |
