# The plus: photos, videos, documents and links | 20 min | app
@goal You can explain what happens when you add a photo to a prompt, where the photo goes, and what Chela checks on the way.
@like The counter where you leave your bag in a museum. The guard checks the size, puts the bag on a shelf and gives you a small ticket. You carry the ticket, not the bag.

@shots plus | The plus menu under an agent | 13,95 The plus, now an x | 50,88 Three kinds of things ;; new-roadmap | The same box in a new roadmap | 13,78 The plus is here too

You asked for "+ icon every where where we ask something write prompt". So there is one component, `PromptBox`, and every prompt uses it: agent pages, chats and roadmap prompts. One box means the plus is never missing.

## The ticket and the bag

@vis plus_flow

The file itself goes into the big drawer, IndexedDB ([[phone-memory]]). Your prompt keeps only a small ticket, called an **item**:

@code src/add/items.js :: const item = :: const item = :: An id, a kind (photo, video, sound or file), a name and a size.

`crypto.randomUUID()` makes a long random id. The chance of making the same one twice is so tiny that nobody checks for it.

A link needs no file. Its ticket holds the address.

## The checks

@code src/add/items.js :: ^export async function addFiles :: One prompt can hold :: First size, then number. Every problem becomes a sentence you can understand, with the file's name in it.

The limits are 10 things in one prompt and 200 MB for one file. Claude chose them. They may become smaller when files are sent to an AI, because free plans have small limits.

## Show first, save after

Look at the order in the rest of the function:

@code src/add/items.js :: change\(\(list\) => \[\.\.\.list :: ^} :: The row appears at once with "Adding...". Then each file is saved. If one fails, its row goes away and you read why.

While something is still being added, the Send button waits. Otherwise you could send a ticket without a bag.

## A tiny picture

For photos, Chela draws a copy of 72 by 72 dots and keeps it with the ticket. A phone photo can be 5 MB. The tiny one is a few kilobytes, so the list opens fast.

## Links: only safe ones

@code src/roadmap/plan.js :: ^export function cleanLink :: ^} :: Adds `https://` if you left it out, then lets through only real web addresses.

Why be so strict? An address can start with other words than `http`, and some of those can run code instead of opening a page. Chela accepts only `http` and `https`. The same function checks blog and video links.

## Cleaning up

When you delete a chat, its files are not removed at once, because you may tap Undo. Chela looks later and removes files that nothing uses and that are more than a day old.

@miss
- Thinking the AI can read what you add. It is kept, not read. The sample answer says so.
- Adding huge videos on a nearly full phone. The limit is 200 MB, your free space may be less.
- Thinking added files are online. They are not. Another device shows the name and says "This file is not on this phone."

@do In any chat, add one photo and one link, then remove the link with the x. Now try to add the link `hello`. Read the message.

@subject **OS**, the part about files. The ticket works like a **file handle**: something small that stands for something big. Removing files that nothing uses any more is a simple form of **garbage collection**.

@interview "A photo can be big, so a prompt keeps only a small record with an id, a name and a size. The file itself is in IndexedDB on the phone. Files that no prompt uses are removed after a day, so Undo still works."

@quiz
? What does your prompt keep: the photo, or a ticket for it?
= A ticket: id, kind, name, size and a tiny picture. The photo is in IndexedDB.
? Which two things does Chela check before it keeps a file?
= Its size, and how many things the prompt already has.
? Why does Chela accept only `http` and `https` links?
= Other kinds of address could run code instead of opening a page.
? Why are files of a deleted chat kept for a day?
= So Undo still works.
