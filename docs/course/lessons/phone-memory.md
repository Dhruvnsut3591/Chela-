# How Chela remembers on the phone | 25 min | app
@goal You can explain where a tick goes after you tap Done, and what could make your phone lose it.
@like Two drawers in a desk. The small one holds one sheet of paper with everything written on it. The big one holds thick files.

@vis two_drawers

## The small drawer: one long text

**Local storage** is a place in the browser where a web page can keep text. Chela keeps one text under the name `chela.v1`.

@code src/data/saving.js :: ^export function save :: ^} :: `JSON.stringify` turns the data into text. `try` and `catch` mean: try this, and if it fails, do not crash.

**JSON** is a common way to write data as text. This is how a part of yours looks:

@ex js :: the shape is real, the content is made up
{
  "version": 2,
  "look": "auto",
  "plans": [{ "id": "first", "goal": "GENAI", "days": [{ "title": "What GenAI is", "doneOn": "2026-12-24" }] }],
  "chats": [],
  "skillEdits": {}
}
@end

When saving fails, `save` gives back `false`, and Chela says: "This phone could not save that. Its storage may be full."

## The store: one place for everything

All screens read from one object. It is called the **store**.

@code src/data/store.js :: ^const START :: ^} :: The empty Chela: what a brand-new phone begins with. The words after `//` are notes for people. The program skips them.

Every change goes through one function:

@code src/data/store.js :: ^// Everything you change :: ^export const takeOnline :: `setState` puts the new values over the old ones and notes the time. The time matters later, when two devices are joined.

@vis save_flow | The screen does not wait for saving.

Why wait 250 milliseconds? While you type, there is a change at every letter. One save after a short pause is enough. Why exactly 250? **Not recorded.**

And if you close the app within that quarter of a second? Chela listens for the moment the page goes away and saves at once.

## The big drawer: files

Local storage holds only a few megabytes. Photos and PDFs go into **IndexedDB**, a small database inside the browser.

@code src/data/files.js :: ^export const listPdfs :: ^export const readFile :: Short functions: list, add, remove, keep, read. Each file has an id, and your chat only remembers that id.

## Old data must still open

An app changes, but your saved things were written by yesterday's version. `convert.js` turns old data into the new shape. When one chat per agent became many chats, nothing was lost.

@code src/data/convert.js :: ^export function convert :: next.plans :: Already version 2 or newer: leave it. Older: rebuild it step by step.

## What can make the phone forget

| Event | On this phone | Online copy |
| --- | --- | --- |
| Refresh or close | Safe | Safe |
| No internet | Safe | Waits |
| Clear Chrome's data, uninstall | **Gone** | Safe, except files |
| Lose the phone | **Gone** | Safe, except files |
| Storage very full | Chrome might clear it. Chela asks it not to | Safe, except files |

@miss
- Keeping your only copy of a PDF in Chela. Keep one in your Drive too.
- "Saved" means "saved online". There are two places. Settings tells you which.
- Changing the shape of saved data without `convert`. Old phones would open an empty app.

@do Open Settings in Chela and read the small line about saving. Then turn on airplane mode, tick or type something, and read the line again.

@subject **OS** and **DBMS.** Memory is fast but forgets, storage is slower but stays: OS calls this the **memory hierarchy**. Waiting a moment and then saving once is a kind of **buffering**. Turning old data into a new shape, as `convert.js` does, is called a **migration** in DBMS.

@interview "All screens read from one store, and the screen never waits for saving. A change is written to the phone after 250 milliseconds, so typing makes one save, not one for every letter. When the shape of the data changed, the old data was converted and nothing was lost."

@quiz
? What is kept in the small drawer, and what in the big one?
= Small: one text with roadmaps, chats, skills, settings. Big: PDFs, photos, videos.
? Why does Chela wait a moment before saving?
= So that typing makes one save, not one for every letter.
? What is the job of `convert.js`?
= It turns data saved by an older Chela into today's shape.
? You clear Chrome's data. What comes back after login, and what does not?
= Roadmaps, ticks, chats, skills and settings come back. Photos, videos and PDFs do not.
