# Costs, growth, backups and care | 20 min | extra
@goal You can say what would break first if Chela had 1,000 users, and what to do each month so that nothing is lost.
@like A scooter. Buying it is one day. Petrol, service and insurance are every month. Most people forget the second part.

## Where the free plans end

@vis costs | Checked on 24 December 2026 on the pages of [Render](https://render.com/hosting/static-sites) and [Supabase](https://supabase.com/pricing). They can change.

For one person, all of this is far away. Your plans, chats and settings are text, and text is tiny.

### A small calculation

Suppose one chat message with its answer is about 2 KB, and you ask 20 questions a day. That is 40 KB a day, or about 15 MB a year. The free database holds 500 MB. So it would last about 34 years. With 1,000 users like you, it would last about 12 days.

This kind of rough calculation is called a **back-of-the-envelope estimate**. It takes two minutes and saves weeks.

## What breaks first with 1,000 users

| Part | With 1 user | With 1,000 users |
| --- | --- | --- |
| Files from Render | Fine | About 1,000 small downloads for each update. Still possible |
| Database size | Years | Days. A paid plan is needed |
| AI questions | A few hundred a day are free | Gone in minutes. This costs real money |
| You | One happy user | Questions, bugs, rules for private data |

**Scaling** means growing without falling over. The cheapest way is to do less: store less, ask less, remember answers that were asked before. That last trick is called a **cache**.

## Free does not mean safe

A free Supabase project pauses after about a week without use, and it has no automatic backups. That is why Chela keeps seven daily copies. But they live in the **same** database. If the whole project were deleted, they would be gone too.

The old rule for important things is **3-2-1**: three copies, on two kinds of places, one of them somewhere else.

@note A backup you have never restored is only a hope. Nobody has practised a restore of your live data yet. Ask for one small test after the real AI is connected.

## A monthly care list

1. Open Supabase and Render. Is there a warning?
2. Has any price or limit changed?
3. Ask Claude: "Check the libraries for known problems and tell me before you change anything."
4. Download one copy of your important things.
5. Look at who has access: GitHub apps, connectors, keys. Remove what you do not use.

@miss
- Building for a million users before you have ten.
- Adding a payment card without a spending limit or an alert.
- Forgetting a server that runs and costs. Your Vultr credit ends on 21 January 2027.

@do Do the calculation for your PDFs. Suppose one book is 30 MB and the free file store is 1 GB. How many books fit? Is it wise to put them online?

@app **Partly now.** Daily copies exist. **Later:** a copy outside Supabase and a practised restore. **Not at all:** scaling to many users.

@quiz
? What would run out first with 1,000 users?
= Free AI questions, within minutes.
? What is a cache?
= A place that remembers answers, so the work is not done again.
? Why are the seven daily copies not a full backup?
= They are in the same database. If the project is lost, they are lost too.
? What does the 3-2-1 rule say?
= Three copies, two kinds of places, one somewhere else.
