# Working well with AI | 25 min | extra
@goal You can write a task that AI gets right the first time more often, and check work you cannot fully read.
@like A very fast assistant from another city. He works all night, but he does not know your house. If you say "make it nice", he will paint the wrong wall beautifully.

This is your real profession in this project: **orchestrator**. The word means the person who decides which helper does which job, in which order, and whether the result is good.

@vis ai_check

## A task that works

Six parts. You used most of them in your own big prompt for Chela.

@ex text :: a task you could really send
Section: App.
Goal: when I miss 2 or 3 days, Chela asks for 15 minutes of revision first.
Why: I stop using apps that make me feel guilty.
Rules: one task only. Kind words. No new library.
Do not touch: login, saving, the look.
Done when: a test covers 0, 1, 2, 3 and 4 missed days,
and I have seen a picture in light and dark.
First show me the plan. Wait for my yes.
@end

| Weak | Strong |
| --- | --- |
| "Make it better" | "The button is hidden behind the keyboard on my phone" |
| "It is broken" | What I did, what I expected, what happened, one picture |
| Ten wishes in one message | One wish, or a numbered list with the most important first |
| "Fix the error" | The first red line of the error, copied |

## The memory problem

An AI reads only a certain amount at once. That amount is its **context window**. In a long chat, old parts are shortened or lost. So important things must live in files.

Chela does this well: `CLAUDE.md` holds the rules, `PLAN.md` the state, and each section has its own notes. A new chat reads them first. That is why you never have to explain your app again.

## Checking what you cannot read

1. **Ask for proof, not for opinions.** "Show me the test that would fail if this were wrong."
2. **Ask for the opposite.** "What could break? What did you not test?"
3. **Use a second reader.** A new chat has not fallen in love with its own code. Give it the change and say: "Find mistakes."
4. **Make the change small.** Small changes are easy to check and easy to undo.
5. **Check facts at the source.** Prices, limits and laws: ask for the link and open it.

## Signs that you should stop

- The third repair of the same bug. Say: "Stop. Explain the cause first."
- A test was changed to make it pass. The test may be right and the code wrong.
- Many files changed for a small wish.
- It wants a password, a payment, or to switch off a safety rule.

## What stays your job

AI can write code, tests and texts. It cannot know what you want, whether it feels right, or what you are ready to be responsible for. When something goes wrong for a user, the answer "the AI did it" does not help anybody.

@miss
- Saying yes to a plan you did not understand. Ask for one simple sentence for each step.
- Believing a sure voice.
- Letting two AIs change the same files at the same time.

@do Take your next real wish for Chela. Write it with the six parts: goal, why, rules, do not touch, done when, plan first. Keep it. You can send it when you are ready.

@app **Yes, now.** This is how Chela is built every day.

@quiz
? Name four parts of a good task.
= For example: goal, rules, what not to touch, and "done when".
? Why do important rules belong in files, not only in the chat?
= A long chat is shortened, and a new chat knows nothing. Files stay.
? How can you check code that you cannot read?
= Ask for tests, ask what was not tested, use a second reader, and try it yourself.
? The same bug comes back a third time. What do you say?
= "Stop. Explain the cause first."
