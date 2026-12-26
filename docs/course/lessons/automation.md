# Automation with n8n and scheduled jobs | 20 min | extra
@goal You can plan an automation on paper: what starts it, which steps follow, and what happens when a step fails.
@like The water pump on your roof with a timer. Nobody presses a button. At six it starts, it checks whether the tank is full, and it stops.

You have already built one. On 23 December at 1:43 am your first n8n flow ran: a clock, a weather request, a saved row ([[journey-1]]).

## Three parts, always

@vis n8n | A reminder for Chela, as a plan. It does not exist yet.

| Part | Technical word | Examples |
| --- | --- | --- |
| What starts it | **Trigger** | A clock, a new row in the database, a message |
| What it does | **Step** or **node** | Fetch, decide, change, save, send |
| What comes out | **Output** | A notification, an email, a row |

When another program starts the flow by calling a special address, that address is called a **webhook**. It is a doorbell for programs.

## Writing a time for a computer

A clock trigger is often written as five fields. This is called **cron**.

@ex text :: how to read a cron line
0  7  *  *  *      every day at 7:00
|  |  |  |  |
|  |  |  |  day of the week (0 is Sunday)
|  |  |  month
|  |  day of the month
|  hour
minute

30 18 *  *  1-5    Monday to Friday at 18:30
@end

Check the **time zone**. Many servers use UTC, the world time. India is 5 hours 30 minutes ahead. A job set to 7:00 UTC rings at 12:30 in India.

## Which tool?

| Tool | Good | Less good |
| --- | --- | --- |
| [n8n cloud](https://docs.n8n.io/choose-how-to-use-n8n) | You see the boxes, nothing to install | Only a free trial, then paid |
| n8n on your own server | The software is free | You pay and care for the server |
| [Supabase Cron](https://supabase.com/docs/guides/cron) | Lives in the database we already have | You write a few lines, no boxes |

For one daily reminder, a job inside Supabase is the smallest answer. n8n pays off when a flow joins many services, and you want to see and change it yourself. You wanted n8n in the plan in order to learn it, and that is a good reason too.

## When a step fails at night

Nobody is watching. So plan four things:

1. **Try again** two or three times, with a pause.
2. **Do not do it twice.** If the job runs again, you should not get two reminders. Note the date of the last one.
3. **Tell someone.** One short message: "The reminder failed today."
4. **Stop at a limit.** A loop that calls an AI a thousand times uses up your day in a minute.

@miss
- Automating something you have never done by hand. Do it by hand three times first.
- Putting keys into the text of a node. n8n and Supabase both have a safe place for them.
- Building a flow with twenty boxes at once. Test after each box.

@do Draw on paper: every Sunday at 18:00, Chela counts your finished days and sends one line. What is the trigger, what are the steps, and what should it say if you finished nothing? Remember the rule: no guilt.

@app **Later.** Reminders are the last point of Stage 3. Everything before works without them.

@quiz
? What is a trigger?
= The thing that starts an automation, such as a clock.
? What does `0 7 * * *` mean?
= Every day at 7:00.
? Your job runs at 7:00 UTC. What time is it in India?
= 12:30 in the afternoon.
? Why must a job be safe to run twice?
= It may be tried again after a failure, and you should not get the same reminder twice.
