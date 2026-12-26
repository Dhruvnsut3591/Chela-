# Chela in an interview | 25 min | app
@goal You can explain Chela in two minutes, answer ten likely questions in your own words, and stay honest about what you did and what is missing.
@like A trailer for one of your videos. It shows the idea, the best scene and the open end. It does not show scenes that were never filmed.

@vis talk_time | Two minutes, cut into five parts.

## The 2-minute explanation

Read it aloud once. Then say it in your own words. Learned by heart, it sounds like somebody else.

**What it is.** "Chela is a free personal web app that I use on my Android phone. The name means apprentice. It is made for lazy ambitious people: it shows one small task a day, never a long list. It also has six agents for things like study, research and content."

**My part.** "I do not write the code myself. I decided what the app must do, chose the design, tried each version and approved every step. Claude Code wrote the code and the tests."

**How it is built.** "The screens are made with React and Vite, and you install the app from the browser. Render hosts the files. Supabase does the login and keeps the database."

**The hard part.** "Chela saves on the phone first, so it works without internet. A copy goes online about three seconds later. The hard part is two devices that change the same roadmap. Every saved thing has a number, and the database refuses a change from a device that has not seen the newest version. Then the two are joined, and ticks from both are kept. That was tested with 60 games of random changes on three pretend devices."

**What is missing.** "The agents still give sample answers, because no AI model is connected. That is the next step, with our own server that keeps the key. Reminders come after that. If you like, I can follow one tap from the screen to the database for you."

## Ten likely questions

@note Claude chose these ten, because interviewers often ask such things about a project. They are not from a real interview.

### 1. What is Chela, and why did you build it?

"It is a personal app for one user, me. I wanted my roadmap, my study help and my reminders in one free app. Roadmaps work today, study help gives samples, and reminders are not built yet."

### 2. Did you write the code yourself?

"No, Claude Code wrote it. I wrote the wishes and the rules, chose the design, tested and approved. I can explain how the parts work together, and I can show you where each thing is in the project."

### 3. What are the main parts?

"The frontend is React and runs on the phone. Render hosts the files. Supabase has the login, two tables and one function. There is no server of our own yet. It comes with the real AI, because a secret key must never be in the app."

### 4. What happens when you tap Done?

"The store changes and the screen shows the tick at once. After 250 milliseconds it is saved on the phone. About three seconds later the changed roadmap goes to the database. My laptop gets it the next time it asks what is new." [[trace]] has every step.

### 5. Why do you save on the phone first?

"Because the app must work without internet, and a tap should never wait. The cost is a second copy that must be kept equal. With server first, there is only one truth, but nothing works offline." [[why-this-shape]] has the details.

### 6. How do two devices agree?

"Each saved thing has a number that goes up with every change. If a phone has not seen the newest number, the database refuses its change and sends the newest version back. The app joins both: the newest stays, and ticks, links and chat messages from both are kept."

### 7. How is your data protected?

"Every row belongs to one owner, and the database shows it only to that owner. New sign-ups are switched off. The app holds only a publishable key, and a test fails if a secret key gets into the code." [[login]] and [[database]] explain the locks.

### 8. Why one table with JSON, and not many tables?

"One table means the same saving code for every kind of thing. The cost is that the database cannot check what is inside, and one tick sends the whole roadmap. The reason was not written down at the time, so I can tell you the trade-off, not the history."

### 9. Tell me about a hard bug. How do you test?

"A chat could crash although our code had not changed. A newer Chrome made `scrollTo` give back a value, and React took it for a clean-up step. A pair of braces fixed it. There are 38 small tests, and a tap test that uses the app at four phone sizes." [[bugs]] has more.

### 10. What is missing, and what breaks with 1,000 users?

"Real AI answers, reminders and practice questions are missing. With 1,000 users, free AI questions would be gone in minutes and the free database would be full in days. That is a rough calculation, not a test. I would also need a privacy policy." [[costs]] has the numbers.

## If you do not know the answer

- "That was not written down. I can tell you what it gives and what it costs."
- "I have not measured that yet." This is true for the frames a second on your own phone.
- "I would have to look it up. It is in this part of the project."

All three are better than a guess. A follow-up question finds a guess quickly.

@miss
- Saying "I built an AI app". Today no AI model is connected.
- Saying "I coded it". Say "I led it, and AI wrote the code".
- Listing tools without a reason. One decision with its cost is worth more than ten names.
- Using numbers you cannot explain.

@do Record the 2-minute explanation on your phone. Listen once. Is every sentence true, and could you answer a "why?" after each one? Change the sentences where you could not.

## Which CS subject is this?

All of them. This table shows where Chela gives you a real example.

| Subject | Example in Chela | Lessons |
| --- | --- | --- |
| System design | Phone first, one entry point for questions | [[#trace]], [[#why-this-shape]], [[#router]] |
| DBMS | Tables, row locks, lost updates | [[#database]], [[#why-this-shape]] |
| Computer networks | Client and server, HTTPS, tokens | [[#how-apps-work]], [[#login]] |
| OS | Memory and storage, files, timing | [[#phone-memory]], [[#plus]], [[#bugs]] |
| DSA | Lists, trees, linear search | [[#screen-languages]], [[#roadmaps]] |
| Git | Commits, branches, one merge, going back | [[#journey-2]], [[#who-does-what]], [[#run-and-publish]] |
| OOP | Only loosely: a default you can override. Our code has no classes | [[#skills]] |

@quiz
? What do you say when somebody asks whether you wrote the code?
? Which part of Chela must you never call finished?
? The reason for a decision was never written down. What do you say?
? Name the five parts of the 2-minute explanation.
= The truth: Claude Code wrote it, you decided, tested and approved.
= The AI answers. They are samples, because no model is connected.
= That it was not recorded, and then what the choice gives and what it costs.
= What it is, my part, how it is built, the hard part, what is missing.
