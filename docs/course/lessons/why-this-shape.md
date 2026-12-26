# Why the system is shaped this way | 25 min | app
@goal You can defend three big decisions of Chela: what we chose, what the other option was, and what our choice costs.
@like A notebook in your pocket and a copy at home. You write in the pocket at once, even on a train. In the evening you copy it. That is fast and safe, but now two notebooks exist, and they can disagree.

A design is good when you can say **why**. So this lesson has three questions. For each one you get our choice, what is written down about it, the other option, and the price.

@note "Recorded" means that the reason stands in our chats or in the project. The trade-offs are general knowledge about apps. They are not a record of what anybody was thinking.

## Question 1: Why save on the phone first?

@vis phone_or_server | The same tap in two designs.

**Our reason is recorded.** On 24 December you asked for a login and wrote: "If I am offline, Chela should still open." The plan for online saving, one hour later, began with "Your phone comes first" and "No internet? Everything still works." You said yes to it.

It also fits the history. Chela saved only on the phone at first. The online copy was added later, next to it.

### What it makes harder

If only one place kept your data, there would be nothing to compare. With two places, somebody must keep them equal. This is the work that came with it:

| Harder | What Chela does about it |
| --- | --- |
| Two devices change the same roadmap | The newest stays, and ticks, links and chat messages from both are kept |
| A deleted thing could come back | A delete is written down as `{ gone: true }`. A missing row never counts as a delete |
| The phone must know what is online already | It remembers the last number it saw, and a short sum for each thing |
| A change is not online at once | It waits about 3 seconds, or longer without internet. A phone that is lost before that takes the change with it |
| It is hard to test | 60 games of random changes on three pretend devices |

@code src/data/things.js :: ^// Kept next to the saved things :: ^export const NO_SYNC :: What the phone must remember only because there are two copies.

### The other option: server first

The app sends each change to the server, waits, and then shows it.

| | Phone first (ours) | Server first |
| --- | --- | --- |
| Without internet | Everything works | You see little or nothing |
| How fast a tap feels | At once | As fast as the internet |
| Where the truth is | In several places, so they must be joined | In one place |
| Code for saving | More, and harder to test | Less |
| Good for | Notes, habits, one person | Bank accounts, tickets, many people on one thing |

## Question 2: Why one `saved` table with JSON?

Every roadmap, chat and skill is one row in the table `saved`. The row has a name, such as `plan:first`, and all its content in one JSON field.

**The reason is not recorded.** What we know: the table was made during the login work, before the plan for online saving was written. The file `database/saved.sql` says what a row is. It does not say why there is only one table. So say in an interview what the choice gives and what it costs, not what somebody wanted.

### The other option: separate tables

@ex sql :: how it could look with separate tables
create table plans (
  id uuid primary key,
  owner uuid not null,
  goal text not null
);
create table days (
  plan uuid references plans (id),
  number int not null,
  title text not null,
  done_on date,
  primary key (plan, number)
);
@end

Here each fact has its own column and stands in only one place. In DBMS this is called **normalisation**.

| | One table with JSON (ours) | Separate tables |
| --- | --- | --- |
| A new kind of thing | A new name, no change in the database | A new table with its own lock |
| Saving and joining | The same code for every kind | Rules for each table |
| Checks by the database | Few. It checks the name, not what is inside the JSON | Many, such as "every day has a title" |
| One tick sends | The whole roadmap | One small row |
| "How many days did I finish in all roadmaps?" | Harder to ask | One short question |

There is also a second table, `saved_days`. It keeps the seven daily copies, also as JSON.

## Question 3: Why do all changes go through `sync_saved`?

`sync_saved` is a function that lives in the database. The app never writes a row itself. It hands over its changes and asks what is new.

@code database/saved.sql :: ^-- The one question the app asks :: ^returns jsonb :: The notes above the function say what it promises. `since` is the last number the phone has seen, `things` are its changes.

**A part of the reason is recorded.** When it was built, Claude Code called it a safe "sync" step that never overwrites something newer, and named the seven daily copies in the same sentence. Why this became a function in the database, and not code in the app: **Not recorded.**

In one visit the function does five things:

1. It checks that you are logged in.
2. It lets in one device at a time.
3. Once a day it makes the daily copy, and it removes copies older than a week.
4. It writes a change only if the phone had seen the newest version. If not, it refuses.
5. It sends back everything that is new.

@code database/saved.sql :: ^  perform pg_advisory_xact_lock :: ^  perform pg_advisory_xact_lock :: The line for point 2. A second device waits until the first is finished.

### The other option: the app writes rows itself

The app could read a row, compare, and write it back. Between reading and writing, the other device could write too. Then one change disappears without a word. DBMS calls this a **lost update**.

| | One function (ours) | The app writes rows itself |
| --- | --- | --- |
| Two devices at the same moment | Safe, one after the other | A change can get lost |
| Something fails in the middle | All of one visit counts, or nothing | A half-finished save is possible |
| Visits to the server | One | Several |
| Where the rules are | In the database, in SQL. Tests need a copy of them | In the app, in one language |
| Changing company later | The function must be written again | Easier |

A group of steps that counts completely or not at all is called a **transaction**.

@note This is a rule of our app, not a lock. The database also lets the logged-in owner write to `saved` directly, and the `grant` line in `saved.sql` says so. Our app simply never does it. In an interview, do not say "the database forces it".

## How the three fit together

Saving on the phone first makes joining necessary. Joining is easier when every thing has a name and a number. One table of named things gives exactly that, and one function hands out the numbers. This is how the code reads today. That it was planned as one idea is **not recorded**.

@miss
- Saying "we chose the best way". Say what it gives **and** what it costs.
- Making up a reason afterwards. "The reason was not written down, but here is the trade-off" is a strong answer.
- Thinking the other option is wrong. For a bank, server first is right.

@do Cover the page. Explain one of the three questions aloud in four sentences: our choice, the other option, one gain, one cost. Then check.

@subject **System design** and **DBMS.** Choosing between two good options is the heart of system design. Normalisation, transactions, locks and lost updates are DBMS chapters, and here you have a real project for each of them.

@interview "Chela saves on the phone first, because it must work without internet. The price is that two devices can disagree, so the newest version stays and ticks from both are kept. All changes go through one function in the database, which lets in one device at a time and refuses old versions."

@quiz
? What does saving on the phone first give, and what does it make harder?
? Name one gain and one cost of the single table with JSON.
? What is a lost update?
? Does the database force the app to use `sync_saved`?
? Why was one table chosen, according to our records?
= It works at once and without internet. Two copies must be kept equal and joined.
= For example, a new kind of thing needs no new table. But the database cannot check what is inside the JSON.
= Two devices change the same thing at the same moment, and one change disappears.
= No. The app always uses it, but the owner could also write to the table directly.
= Not recorded. Only what a row holds is written down.
