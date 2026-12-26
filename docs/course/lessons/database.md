# The database and online saving | 25 min | app
@goal You can describe the two tables, explain the lock on each row, and say how two devices agree on the same data.
@like A shared notebook in a locker. Your key opens only your locker. Each page has a number, so you can ask: "What is new since page 41?"

@need
- Roadmap: one goal, cut into 30 days with one task a day. A finished day gets a **tick**
- Skill: a short page of rules that an agent, a helper with one job, follows
- JSON: a common way to write data as text
- Publishable key: a key that only says which project the app wants. It opens nothing alone

A **database** keeps data in **tables**. A table has **columns** (the kinds of facts) and **rows** (one thing each).

@vis database | Real tables and columns. `saved_days` keeps the last seven mornings.

## The table, in SQL

@code database/saved.sql :: ^create table public.saved \( :: ^\); :: **SQL** is the language for databases. `uuid` is an id, `jsonb` is a piece of data as JSON, `not null` means it must be filled in.

`primary key (owner, name)` means: one owner can have only one row with the same name. So `plan:first` exists once for you.

## The lock on every row

@code database/saved.sql :: ^-- The lock :: with check :: Without this block, anyone with the publishable key could read everything.

- `enable row level security`: from now on, no row is visible unless a rule allows it.
- `revoke all`: take every right away first.
- `create policy`: you may touch a row only if `owner` is you.

**Row level security** is a lock inside the database itself. Even a mistake in the app cannot open it. It was tested with two pretend people, and neither could see the other's rows.

## Sending changes: one question

The app never writes to the table directly. It asks one function in the database, `sync_saved`: "Here is what changed. What is new since number 41?"

@vis sync_round | One round. Usually it is over in a moment.

@code src/data/online.js :: ^const SOON :: ^const AT_ONCE :: Waits 3 seconds after a change. If it fails, it tries again after 15 seconds, then 1, 5 and 15 minutes.

## Two devices, one truth

You tick day 3 on the phone and add a link on the laptop, both without internet. Who wins? Both.

@vis join_rules

@code src/data/things.js :: ^// The same thing changed here and online :: ^  if \(kind === 'chat' :: For a roadmap: take the newer one, then add ticks and links that only the older one has.

**Not one lost tick** was the goal. It was tested with 60 games of random changes on three pretend devices. Every time, all three ended the same.

## What does not go online

Photos, videos, PDFs, their tiny pictures and half-typed words. You agreed to this plan: the free plan has 1 GB for files, and one file can be 50 MB at most.

@space The Supabase page that shows your real tables is private, so there is no picture of it here. You can open it yourself: your project, then Table Editor.

@miss
- "I deleted it, so it is gone everywhere at once." It can stay in the daily copies for up to a week.
- Thinking a daily copy has a button. It does not. Ask Claude to bring one back.
- Making a new table without the lock. The notes say: every new table needs the same lock and a test.

@do Tick a day on your phone. Wait ten seconds. Open Chela on your laptop, log in, and look. Then write down, in your own words, what `seq` was needed for.

@subject **DBMS**, database management systems. This lesson has real examples of a table, of access rights, and of a primary key made of two columns (`owner` and `name`), which is called a **composite key**. A rule for who may see which row belongs to the chapter on database security.

@interview "My roadmaps and chats are in one PostgreSQL table, with one row for each thing. Row level security is on, so a logged-in user sees only their own rows. That was tested with two pretend users. When two devices change the same roadmap, the newest version stays, but the ticks from both are kept."

@quiz
? What does row level security do?
= It lets each user see and change only their own rows, inside the database.
? What does the phone ask the database in one round?
= "Here is what I changed. What is new since the last number I saw?"
? Two devices change the same roadmap. What happens to the ticks?
= Ticks from both devices are kept.
? Why does Chela keep seven daily copies itself?
= The free plan has no automatic backups.
? What stays only on the phone?
= Photos, videos, PDFs and half-typed words.
