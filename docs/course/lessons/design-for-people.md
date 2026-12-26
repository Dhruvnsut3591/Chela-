# Design for people: UI, UX and accessibility | 20 min | extra
@goal You can look at a screen and name three concrete things to improve, and check that everybody can read and tap it.
@like A door. If people pull a door that must be pushed, the door is wrong, not the people.

**UI** (user interface) is what is on the screen. **UX** (user experience) is how it feels to get something done. A beautiful screen can still be annoying to use.

@vis ux_loop | You did this yourself: you used Chela, named what bothered you, and we changed it.

## Six rules that fix most screens

| Rule | Bad | Better |
| --- | --- | --- |
| One main action | Four orange buttons | One orange button. Chela has this rule |
| Say what happens | "Submit" | "Make roadmap" |
| Answer every tap | Nothing for two seconds | "Adding..." at once |
| Let people go back | "Are you sure?" each time | Do it, and offer Undo |
| Explain errors | "Error 401" | "That email or password is not right" |
| Do not make people remember | An empty box | Two examples to tap |

## Empty, loading, error, offline

Every screen has more than one state. Beginners draw only the perfect one. Ask for each screen: what does it show when there is nothing yet, while it loads, when it fails, and without internet? Stage 2B has a point for these messages.

## Accessibility: for everybody

**Accessibility** means that people with weak eyes, shaking hands or a screen reader can use it too. It also helps you, in bright sun with one hand free.

@vis contrast | **Contrast** compares the light of text and background. The highest possible value is 21 to 1.

The international guideline is [WCAG](https://www.w3.org/TR/WCAG22/). Two of its rules are easy to check:

- Normal text needs a contrast of at least **4.5 to 1**.
- Things you tap should be at least **24 by 24 pixels**. Chela's own rule is stricter: 48 high.

@ex html :: a button only for the eye, and one for everybody
<div onclick="remove()">x</div>

<button aria-label="Remove photo">x</button>
@end

A **screen reader** speaks the page aloud. For the first line it says "x". For the second it says "Remove photo, button". Chela's code has such labels on its icon buttons.

## Test with one person

Give your phone to a friend. Say: "Add a roadmap for Python." Then stay silent. Where they stop is your next task. Five minutes teach more than an hour of guessing.

@miss
- Using colour alone to say something. Add a word or a shape.
- Asking "Do you like it?" People are polite. Ask them to do something.
- Copying another app's look. Take ideas, draw your own.

@do Use Chela for two minutes with your eyes almost closed, and then with your left thumb only. Write down the first thing that was hard.

@app **Partly now.** Contrast, button size, labels and Calm mode are done and tested. **Later:** a test with a screen reader and one with another person. Our records show neither yet.

@quiz
? What is the difference between UI and UX?
= UI is what you see. UX is how it feels to get something done.
? What contrast does normal text need?
= At least 4.5 to 1.
? Why is Undo often better than "Are you sure?"
= It does not stop you each time, and it still saves you from mistakes.
? Name the four states of a screen that beginners forget.
= Empty, loading, error and offline.
