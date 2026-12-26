# Our journey, part 2: from pictures to a live app | 20 min | app
@goal You can tell how the design became an app on your phone in about 28 hours, and why the work was cut into small approved steps.
@like Building a house room by room. Each room is finished and shown to you before the next one starts. If you dislike the kitchen, the bedroom is still fine.

@vis journey2 | From the first working app to the online copy.

## The steps, and what you approved

| Step | What was built | Your word |
| --- | --- | --- |
| Stage 2A | Home, Study chat, Roadmap, menu, icon | You tried it, then asked for a new look |
| New look | Only the robot on Home, six agents, many roadmaps, Drafts | "Approve new look" |
| Orbit | One 3D orbit, a logo for each roadmap, growing text boxes | "Approve Roadmap page" |
| The plus | Files and links in every prompt | "Approve the plus" |
| Sections | Separate notes for Design, App and Backend | "Approve sections" |
| Online | The free Render site | "do rest of work in browser yourself" |
| Login | Lock on the door and in the database | "Yes, make it live" |
| Online saving | Phone first, then a locked copy | "Make saving live" |

Nothing reached your phone without your yes.

## How much code each step added

@vis commits | Lines added in each saved version that added more than 100 lines. Only our own folders are counted: the app, its tests, the design and the database.

## Choices you made on the way

- **Drafts replaces Skills** in the menu, because you wanted chat history and past work there too.
- **A beagle, not a rabbit**, hops on the board. The idea came from a website you sent. The drawing is our own.
- **Nothing sits in the middle** of the roadmap orbit. You said: "just connect the roadmaps".
- **Links are yours to add.** Chela never makes up a video link.
- **Backend before Stage 2B**, so Chela becomes useful sooner.

## A real example: how one wish became code

You wrote: "when I write prompt if a line completes the whole line move upward not horizontally". It became one small component, used by every text box:

@code src/ui/GrowBox.jsx :: export function GrowBox :: ^} :: The box measures how tall its words are and takes that height. Newer phones do this alone, so the code first asks whether it is needed. Without it, long text would slide sideways or hide.

## What changed between the two chats

While Claude Code built the new look, the planning chat saved a file named `WHAT_I_WANT.md` in the same repo. When Claude Code wanted to save, GitHub refused, because the online copy had something new. It looked first, saw a harmless new file, and joined both versions. That joining is a **merge**, and it is in your history.

@note One rule came out of this: only one chat changes the app code at a time.

@miss
- Approving without trying. "Looks fine" on a picture is not the same as using it for a day.
- Asking for ten changes in one message. Your best results came from one topic at a time.
- Forgetting the private preview. New things can be tried there before they go live.

@do Open your repo on GitHub, tap **Commits**, and find the one called "Login with Supabase". Read its short note. That note is why commits have names.

@subject **Git.** Each approved step is a commit, new work lives on a branch, and a merge joins two versions. The refused save in this lesson is a normal Git case: the online copy had a commit that the other side did not have yet.

@interview "The app was built in small steps, and nothing went live before I approved it. Every step is a commit on GitHub. Once, two chats had saved to the same project, GitHub refused the second save, and a merge joined both versions."

@quiz
? Why was the work cut into small steps?
= So you could try and approve each part, and a wrong part would not spoil the rest.
? What is a merge?
= Joining two versions of the project into one.
? Who adds the video links, and why?
= You do. Chela must never make up links.
? Which component came from your wish about growing text?
= `GrowBox`.
