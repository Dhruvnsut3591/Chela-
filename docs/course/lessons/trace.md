# One full trace: follow a single tap | 25 min | app
@goal You can follow the tap on Done from your finger to the database and to a second device, and name the file at each stop.
@like Following a parcel. At each stop somebody scans it, does one small job and hands it on. If it gets lost, the last scan tells you where to look.

You know the database from [[database]]. The store and the rules of the 30 days come later, in [[phone-memory]] and [[roadmaps]]. The box after the pictures has the words you need until then.

@shots path | Before the tap | 78,97 Your finger here ;; path-done | After the tap | 30,3 "1 of 30 days done" | 62,24 The rocket moved ;; settings | About 3 seconds later | 45,77 "Saved online"

@need
- Component: a function that gives back a piece of screen
- React: the library that changes the screen when the data changes
- Store: the one place where Chela keeps its data while it runs
- `setState`: the function that puts a change into the store
- Local storage: a place in the browser that keeps text on the phone
- Gym card: our comparison for the login token, a signed text that proves who you are

@vis trace | Ten small stops. The first four take less time than a blink.

## Stop by stop, in the real code

### 1. The button

@code src/roadmap/DayTask.jsx :: <button className="big main" :: </button> :: The button knows nothing about roadmaps. It only calls `onDone`.

### 2. The screen decides what that means

@code src/roadmap/Roadmap.jsx :: ^  function mark :: ^  } :: Marks the chosen day, keeps it chosen, and starts the burst of dots, unless Calm mode is on.

### 3. The change is made in one place

@code src/roadmap/save.js :: ^const changePlan :: ^const changePlan :: Goes through all roadmaps, changes the one with this id, and leaves the others alone.

### 4. The store takes it

`setState` puts the new list in place, notes the time of the change, tells every screen, and plans a save in 250 milliseconds ([[phone-memory]]).

React notices the new data. The day is now drawn as done, "0 of 30" becomes "1 of 30", the rocket flies on.

### 5. The phone keeps it

`save` writes the text into local storage. From this moment the tick survives closing the app. **Up to here, no internet was needed.**

### 6. Online saving wakes up

@code src/data/online.js :: const quit = subscribe :: ^  }\) :: It listens to the store. A real change of yours means: say "waiting", and start a round in 3 seconds.

### 7. The question goes out

@code src/data/online.js :: ^async function ask :: ^} :: `fetch` sends the request. `Authorization` carries your gym card from [[login]]. If the card is too old (answer 401), it gets a new one and tries once more.

### 8. The database checks and writes

@code database/saved.sql :: ^  for thing in select :: ^  end loop; :: For each thing: write it, but only if the phone had seen the newest version. Otherwise refuse, and send the newest back.

### 9. The other device

Your laptop asks the same question when Chela opens there: "What is new since my number?" The answer contains the roadmap with the tick. `receive` joins it, the store changes, and the screen follows.

## The same question for a chat

| Stop | Today | With real AI |
| --- | --- | --- |
| You press Send | `send.js` saves your question | The same |
| Who answers | `samples.js`, after 1.5 seconds | Our server asks a model |
| Where the key is | No key needed | On the server |
| The answer is saved | Phone, then online | The same |
| No internet | Still answers, with a sample | "You are offline" |

@miss
- Looking for a bug at the end when the first stop failed. Go stop by stop: did the button react? Is it there after a refresh? Does Settings say "Saved online"?
- Thinking the tick waits for the internet.

@do Do the trace with your own phone. Airplane mode on, tick a day, close Chela, open it: which stops are proven now? Airplane mode off, wait, look at Settings: which stops are proven now?

@subject **System design** and **computer networks.** Following one request through every part is typical system design work. The step to the server is an HTTP request of the kind `POST`, with a token. The answer `401` is the standard code for "not logged in".

@interview "When I tap Done, the screen changes at once and the phone saves the tick after 250 milliseconds. About three seconds later, the app sends the changed roadmap to one function in the database, together with my login token. My laptop gets the tick the next time it asks what is new."

@quiz
? At which stop is your tick safe if the app closes?
= At stop 5, when it is written into local storage.
? What does the phone send along to prove who you are?
= The token from the login.
? Why does the database sometimes refuse a change?
= The phone had not seen the newest version. It gets that one back and joins the two.
? You see the tick on the phone but not on the laptop. Name two places to check.
= Whether Settings on the phone says "Saved online", and whether the laptop has internet and is logged in.
