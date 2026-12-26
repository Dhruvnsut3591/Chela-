# Drafts, skills and Settings | 20 min | app
@goal You can change a skill without fear, find old work, and explain how "First version" and "Undo" can bring things back.
@like A recipe book. The printed recipe stays in the book. You write your own version on a card and clip it on top. Take the card off, and the printed one is still there.

@shots skills | Skills: one card for each | 50,10 Choose an agent | 33,92 Change the rules | 73,92 Open a chat with it ;; chats | Chat history | 91,8 Delete, with Undo ;; work | Past work | 38,24 Made with a skill, kept by itself

## What a skill is

A skill is a name, one line about it, the rules, and two examples to tap:

@code src/ai/skills.js :: id: 'scripts' :: ^    }, :: The rules in `text` are plain sentences. You can write skills without coding.

Good rules are short and checkable. "Under 60 seconds" can be checked. "Make it nice" cannot.

## The card on top of the recipe

@vis skill_words

Your words are stored apart from the first version:

@code src/ai/skills.js :: ^// The words the agent follows :: ^} :: `edits[id] ?? ...` means: your words if they exist, otherwise the first version.

`editSkill` has a nice detail. If you type exactly the first version again, or empty the box, it removes your card instead of saving a copy.

Why keep them apart? If Claude improves the first version later, skills you never touched get better by themselves, and yours stay yours.

## Undo: a function that remembers

@code src/chat/send.js :: ^// Takes something out of a saved list :: ^} :: `takeOut` removes a chat and gives back **another function**. That one puts the chat back in the same place.

The note at the bottom, "Chat deleted. Undo", keeps that second function for 6 seconds. This idea, a function that remembers something from when it was made, is called a **closure**.

## Past work

When you use a skill, the answer is saved twice: in the chat, and as a finished piece in Past work. General chat goes only to Chat history.

| You ask in | Chat history | Past work |
| --- | --- | --- |
| General chat, below an agent | Yes | No |
| An option, such as Scripts | Yes | Yes |

## Settings

@shots settings | Settings | 50,51 Like phone, light or dark | 50,61 Full or Calm motion | 50,77 Where your things are saved | 50,84 Log out

@code src/settings/SettingsSheet.jsx :: ^const SAVED :: ^} :: Four honest sentences. The code picks the one that is true at this moment.

More Settings, such as reminders and connections, belong to Stage 2B.

@miss
- Writing ten rules in one skill. Three to five work better.
- Expecting your edited skill to change answers today. It will, once a real AI reads it.
- Thinking Log out deletes your things. It only locks the door.

@do Open Drafts, Skills, Study, Simple explainer. Add one rule of your own, for example "Give one example from instrumentation". Save. Then tap Edit and look at the First version button.

@subject **Closest subject: OOP**, object-oriented programming. A first version that your own words can replace is like a **default** that you **override**. Our code has no classes, so this is the same idea in another form. The closure behind Undo does what an object with private data would do in OOP.

@interview "Every skill has a first version, and my own words are saved apart from it. If I clear my version, the first one is back. Undo is careful in the same way: deleting a chat gives back a function that can put the chat in its old place."

@quiz
? Where are your changed words kept, and why apart?
= In `skillEdits`, apart from the first version, so the first version is never lost.
? What does the Undo button really hold?
= A function that puts the deleted thing back in its place.
? Which answers land in Past work?
= Only those made with a skill.
? What does "Calm" change?
= Moving parts are turned off and simple fades are used.
