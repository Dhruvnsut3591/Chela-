# Agents, chats and the router | 25 min | app
@goal You can follow a question from the typing box to the answer, and say exactly which file will change when a real AI is connected.
@like A post office with one counter. Whoever you write to, every letter goes over the same counter. If the office gets a new delivery van, only the counter needs to know.

@shots agent | An agent: options on top, general chat below | 82,31 An option opens a chat with that skill | 40,83 Or ask anything here ;; skill-chat | A chat that follows the skill Scripts | 28,5 The skill's name | 50,13 Read or change its rules ;; answer | The answer | 30,27 "no model connected" | 91,27 The label Sample

## Six agents, one chat screen

An agent here is a name, a logo and a list of options. They stand in `src/art/agents.js`:

@code src/art/agents.js :: ^  Content: :: ^  }, :: `path` is the drawing of the logo. `tools` are the options around it.

There is one file for chats, `Chat.jsx`. It gets an agent and maybe a skill, and shows the right words. Six copies would mean six places to fix each bug.

## The journey of a question

@vis ask_flow | The four files a question passes through.

**1. send.js saves your question first.** Then nothing is lost, even if the answer never comes.

@code src/chat/send.js :: ^export function send\( :: ^} :: `turn` is one question with its answer. It starts with the status `thinking`.

**2. It hands everything to the router.** This includes the words of the skill: yours, if you changed them.

@code src/chat/send.js :: ^async function answer :: ^} :: `await` means: wait here until the answer is back. If it fails, the status becomes `failed` and you see "Try again".

**3. The router waits and asks for a sample.** This is the whole router today:

@code src/ai/router.js :: ^export async function askAgent :: ^} :: Four lines. `model: null` is why the screen says "no model connected".

So "Thinking..." is a timer of 1.5 seconds. Chela is not thinking. It lets you see how the real app will feel.

## Why one door is so useful

In Stage 3 we change **this one file**. It will call our own server, the server will ask Gemini, and if the limit is reached, a backup.

@vis ask_later | The dashed boxes do not exist yet. [[real-ai]] teaches how they work.

The chats, the skills, Drafts and saving can stay as they are. This way of cutting a program is called **separation of concerns**: each file has one job.

## What the samples do

`samples.js` looks at the skill and gives back ready-made words. If you typed your real units in Study, it uses your words. It never adds a topic.

@miss
- Judging Chela's cleverness now. You are testing the screens, not the brain.
- Calling `router.js` and `route.js` the same thing. The first picks who answers. The second picks which screen you see.
- Thinking a skill does something today. Its words travel with your question, but nobody reads them yet.

@do Ask the Study agent two very different questions, "What is an op-amp?" and "Who won the cricket match?". Compare the answers. What does that prove?

@subject **System design.** One entry point for every question is often called a **gateway**. Because the chats do not know who answers, the two sides are **loosely coupled**: you can change one without changing the other.

@interview "Every question in my app goes through one small file, the router. Today it gives back sample answers, because no AI model is connected yet. When one is connected, that file will call our own server, and the chats can stay as they are."

@quiz
? Is Chela thinking when it says "Thinking..."?
= No. It is a timer of 1.5 seconds.
? Why is your question saved before the answer comes?
= So it is not lost, even if the answer never arrives.
? Which file changes when a real AI is connected?
= `src/ai/router.js`. It will call our own server.
? What happens to an answer when you delete the chat while it is "thinking"?
= It is dropped. The code checks whether the chat still exists.
