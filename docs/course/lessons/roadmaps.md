# Roadmaps: the 30-day rules, names and logos | 25 min | app
@goal You can explain, without the word AI, how Chela knows which day is today, how it names a roadmap and how it picks a logo.
@like A paper calendar with boxes to tick. It has no brain. It has a rule: the first empty box is today's.

@shots panel | A tap on a logo | 50,74 Today's task | 22,82 Easy or Free | 75,82 Done ;; path | The path of 30 days | 51,15 Today | 45,20 The rocket stands at the next day | 85,85 Your links ;; path-done | After Done | 50,95 Undo is always there

## Rules are enough here

A **rule** is a fixed step: the same input always gives the same answer. Rules are free, work offline and never invent things. Counting is a job for rules. Explaining convolution is a job for AI.

@vis day_rules | Three situations and what the rule does.

All of this is in two small functions:

@code src/roadmap/plan.js :: ^// The first day that is not done :: ^} :: `nextDay` finds the first day without a tick. `todayIndex` first asks: was a day finished **today**? If yes, it stays there.

Without the second function, Chela would push day 2 at you the moment you finish day 1. That breaks the promise of one small task.

## Making a plan

@code src/roadmap/plan.js :: ^export function makePlan :: ^} :: Only GENAI has sample topics. Every other goal gets "Topic 1, Topic 2...", because Chela must not make up a syllabus.

Your whole prompt is saved in `prompt`. Nothing reads it yet. When the real AI comes, it will use these words to make real days.

## Finding a short name in your words

You write a whole prompt, but the orbit needs a short name.

@vis name_flow

`name.js` does this with **patterns**, which are descriptions of text such as "the word learn, then anything". The technical word is **regular expression**. If the name is wrong, you tap it and type your own.

@code tests/plan.test.js :: a short name is found :: ^}\) :: The test shows it best: prompts on the left, names on the right.

## Picking a logo

There are 24 logos. Each has a list of words. The longest word that fits wins, and general words like "course" count only if nothing else fits. So "AI course" gets the chip, not the book. No match? You get the first letter of the goal.

@code src/roadmap/logos.js :: ^// words: :: ^// weak: :: The rule, in the notes at the top of the file.

A brand-new drawing for any topic needs AI. That is on your list for later.

## Changes in one place

@code src/roadmap/save.js :: ^export function setDone :: ^} :: One line marks the day. The other tells the robot on Home that it may be happy once.

@miss
- Expecting other roadmaps to have real topics now.
- Using AI for a job that is only counting. It costs a request and can be wrong.
- Thinking a missed day is lost. It waits. The kind message and the revision plan are part of Stage 2B.

@do Write on paper what today's day is in each case: (1) you finished day 4 yesterday, (2) you finished day 4 an hour ago, (3) you finished day 4 a week ago.

@subject **DSA.** Finding the first day without a tick is a **linear search** in a list: look at each one until it fits. Choosing a logo is a search for the longest matching word. The short name comes from **pattern matching** in text.

@interview "The task of the day needs no AI. A rule looks for the first day without a tick, and a finished day stays "today" until tomorrow. Rules are free, work without internet and give the same answer every time."

@quiz
? You finish day 1 at 10 am. Which day does Chela show at 11 am?
= Day 1, done. Day 2 starts tomorrow.
? Why does your control systems roadmap say "Topic 1"?
= Chela never makes up topics. Real ones need the real AI or your syllabus.
? What decides the logo?
= Words in the goal. The longest matching word wins. Without a match, the first letter.
? When is a rule better than AI?
= When the steps are fixed, like counting. It is free, works offline and gives the same answer every time.
