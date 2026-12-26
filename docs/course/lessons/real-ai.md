# Connecting a real AI model | 25 min | extra
@goal You can explain every step between your question and a real answer, and judge the plan that Claude Code will show you next.
@like A very well-read new intern. He has read almost everything, forgets you after each conversation, and sometimes says a wrong thing with great confidence. Good instructions and the right papers on his desk make him useful.

This is the next step for Chela, so this lesson is worth reading twice.

## What a model does

A **large language model** (LLM) has learned from huge amounts of text which piece of text usually comes next. A piece is a **token**, about three quarters of an English word. It does not look things up. So it can write a wrong fact in perfect English. That is called a **hallucination**.

Two consequences for you: check facts for your exam, and never let it invent links or PYQs.

## The way of a question

@vis ai_request | The app never talks to the model directly.

## The server in the middle

Our server will be a small function, for example a Supabase **Edge Function**: a piece of code that runs on their computers only when it is called.

@ex js :: the idea of our server, shortened
export async function handle(request) {
  const user = await whoIs(request)            // no login, no answer
  if (!user) return reply(401, 'Please log in')
  if (await countToday(user) >= 60) return reply(429, 'Daily limit reached')

  const { question, skill } = await request.json()
  for (const model of ['first-choice', 'backup']) {
    const answer = await askModel(model, { rules: skill, question })
    if (answer.ok) return reply(200, { text: answer.text, model })
  }
  return reply(503, 'No model has time now. Try again later.')
}
@end

The secret keys are stored in the server's own safe place, called **secrets** or **environment variables**. You type them there yourself. Never in a chat and never in GitHub.

## What the model receives

1. **Rules:** who it is, plus the words of your skill.
2. **Context:** your subject, your unit, perhaps a page of your PDF.
3. **The question.**

All of it together is the **prompt**. This is the moment when your 20 skills start to matter.

## Answers from your own PDF

A long book does not fit into one question, and free plans count the size too. So you send only the best parts:

@vis rag | This way of working is called **RAG**: find first, then answer.

Ask for page numbers. Then you can check the answer in seconds.

## Limits

Limits count requests per minute, tokens per minute and requests per day. For Gemini, [the daily count starts again at midnight Pacific time](https://ai.google.dev/gemini-api/docs/rate-limits), which is early afternoon in India. People reported about 500 requests a day for a Flash-Lite model and about 20 for a Flash model in late 2026. These numbers changed several times. The true ones are in your own Google AI Studio.

On free plans, a company may use your questions to improve its products. So send no private things.

## How to judge the plan you will get

| Ask | Good answer |
| --- | --- |
| Where is the key? | On the server, as a secret |
| Who may ask? | Only a logged-in user, with a daily limit |
| What if the limit is reached? | A backup, and a message that says so |
| Which agent first? | One. Study. Then test |
| What does it cost if I use too much? | Nothing. It stops |

@miss
- Connecting all six agents at once.
- Trusting an answer because it sounds good.
- Adding a payment card "only for testing" without setting a spending limit.

@do Take one skill, for example Simple explainer, and paste its words into any AI chat you use, followed by an op-amp question. Then ask the same question without the skill. Compare.

@app **Yes, next.** This is Stage 3 and it waits for your go-ahead.

@quiz
? Why does Chela need a server between the app and the model?
= It keeps the secret key, checks the login and counts the requests.
? What is a hallucination?
= A wrong statement that sounds right.
? What three things does the model receive?
= Rules (the skill), context and the question.
? What should happen when the first model's limit is reached?
= The server asks a backup, and the app says that it did.
? What does RAG mean in simple words?
= Find the best pieces of your documents first, then answer with them.
