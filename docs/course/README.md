# The Chela course

`Chela_Course.pdf` is the finished book. Everything else here is what it is made from. Nothing in this folder is part of the app.

## Last point read

| Source | Read up to |
| --- | --- |
| Planning chat, "Building a personal PWA with AI" (claude.ai) | Message 149, 24 December 2026, 19:37 IST: Dhruv's course request |
| Claude Code chat where the app is built | Message 98, 24 December 2026, 19:17 IST: online saving is live, "Keep it for now" (the Supabase connector) |
| Git | Commit `939a969`, 24 December 2026, 19:11 IST (30 commits) |

Not readable: results inside folded "Ran a command" groups in the Claude Code chat. A few long early messages of the planning chat were read in shortened form.

## Update the course

The rule is in `WHAT_I_WANT.md`. In short:

1. Read everything after the points above: both chats, then `git log 939a969..main`, then the notes.
2. Change the lessons in `lessons/`. When the app starts to use a Part B topic, move that lesson to Part A.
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
| `lessons/A*.md`, `B*.md` | The lessons |
| `lessons/START.md`, `GAP.md`, `Z*.md` | How to use it, the comparison before Part B, the end parts |
| `course.json` | Title, version, date |
| `visuals.py` | All diagrams and charts. Numbers for charts come from the project |
| `images/`, `shots.cjs` | Real pictures of the app, and the script that takes them |
| `style.css`, `build.py` | The look, and the builder |

## How a lesson is written

First line: `# A1 Title | 20 min`. Then normal markdown (`##`, lists, tables, `**bold**`, `[[A5]]` for a link to a lesson) and these blocks:

| Block | Use |
| --- | --- |
| `@goal`, `@like`, `@first`, `@note`, `@do` | Goal, everyday comparison, "read this first", note, exercise |
| `@app` | Part B only: does our app need it now, later or not at all? |
| `@miss` | Common mistakes, followed by a list |
| `@vis name`, then a bar and a caption | A diagram from `visuals.py` |
| `@shots name`, caption, then `x,y label` parts, `;;` between pictures | Pictures with numbered labels. x and y are percent |
| `@space text` | A labelled empty space for a picture we cannot take |
| `@code path :: start :: end :: caption` | Real code, cut from the current file. Start and end are search patterns |
| `@ex lang :: caption` ... `@end` | A made-up example. It is marked as not our code |
| `@quiz` | 3 to 5 lines with `? `, then the same number with `= ` |
| `@words` | Glossary list, `- word: meaning` |
