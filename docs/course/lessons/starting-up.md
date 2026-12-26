# Starting up, and moving between screens | 25 min | app
@goal You can follow what happens from the tap on the icon to the robot, and explain how Chela knows which screen to show.
@like A theatre. The stage manager opens the door, checks the ticket, and decides which scene is on. One actor, the robot, never leaves the building, because his costume takes long to put on.
@first This lesson uses the words function, list and `if`. You met them in [[basics-1]] and [[basics-2]].

@vis boot

## Step 1: main.jsx starts everything

@code src/main.jsx :: navigator.storage :: ^\) :: The last lines put the component `Door` into the empty box from `index.html`.

- The first line asks the phone **not** to clear Chela's things when storage runs low. That was added after we saw that your phone was nearly full.
- The second waits 9 seconds, then removes files that no prompt uses any more.

If you removed the last block, you would see a blank page.

## Step 2: Door.jsx checks the ticket

@code src/login/Door.jsx :: export function Door :: ^} :: Logged in: show `App`. Not logged in: show `Login`. Came from a password email: show `NewPassword`.

## Step 3: App.jsx chooses the scene

@code src/App.jsx :: const DRAFTS :: </div> :: Read the lines that begin with `{name ===`. Each one says: if the name is this, show that screen.

Look at `Home`. It has no `if`. It is always there, only hidden. Building the robot again each time would make you wait.

The timers prepare the two heavy 3D scenes after 2.5 and 4 seconds, while you look at the robot. That is why Drafts opens at once.

## How a screen gets its name: the hash

Look at the address of any page: everything after `#` is the **hash**. Chela writes the screen's name there, for example `#agent-study` or `#roadmap-first`.

@code src/ui/route.js :: ^export function readRoute :: ^} :: Cuts `agent-study` at the dash into a name and an id, then checks that such a screen exists. Anything unknown opens Home.

Why this way? Because the browser already remembers addresses. So the **back button of your phone works** without extra code. This idea is called **routing**. Do not mix it up with the AI router, which picks a model.

## State: what the screen remembers for a moment

@code src/home/Home.jsx :: const \[settings :: const \[settings :: `settings` is a small memory: is the Settings panel open? It starts with `false`.

**State** is data that can change while you use the app. `useState` gives two things: the value now, and a function to change it. When you tap the icon, `setSettings(true)` runs, React sees the change and draws the panel.

@miss
- Mixing up **state** and **saved data**. State is forgotten when you close the app. Saved data is not. [[phone-memory]] is about saved data.
- Thinking each screen is a separate web page. There is one page. JavaScript swaps the scene.
- Asking for "a new page" when you mean a panel. Say what should happen when you press back.

@do Open Chela in Chrome on your laptop. Tap around and watch the address after `#`. Then type `#drafts-skills` yourself and press Enter.

@subject **Closest subject: OS.** Starting in a fixed order, keeping a costly thing in memory and preparing heavy work early are ideas from operating systems. Look for "boot sequence", "cache" and "preloading".

@interview "When Chela opens, it first checks whether I am logged in, and then it decides which screen to show. The 3D robot stays in memory, so it is not built again each time. The two heavy 3D scenes are prepared a few seconds later, while I am still on the first screen."

@quiz
? What does `Door` decide?
= Whether you see the app, the login page or the new password page.
? Why does Home stay in memory?
= So the robot does not have to be built again.
? What is written after `#` in the address, and why?
= The name of the screen, so the phone's back button works.
? What is the difference between state and saved data?
= State is forgotten when the app closes. Saved data stays.
