# The bug diary | 25 min | app
@goal You know what a bug is, you can retell five real ones from Chela, and you can report a new one so it gets fixed fast.
@like A doctor. "I feel bad" does not help much. "My left knee hurts when I climb stairs, since Monday" does.

A **bug** is when a program does something other than what we meant. Every app has them. Good teams find them early and make sure each one cannot come back.

@vis bug_loop

## Bugs you could have met on your phone

| What happened | The cause | The fix |
| --- | --- | --- |
| Opening Study froze for half a second | The logo was drawn only at that moment | Prepare the pictures before they are needed |
| Dots dropped to 41 to 47 frames a second | Each round dot was drawn one by one | Let the graphics chip draw them together |
| The chat could crash in new Chrome | `scrollTo` started giving back a value, and React took it for a clean-up step | Put braces around it |
| Done was hidden behind the typing box on short phones | Two things wanted the same place | New spacing, checked at four phone sizes |
| A panel closed the moment it opened | One tap counted as two: open, and "tap outside" | A tap outside counts only if it also began outside |
| Buttons did nothing on the private preview page | That page blocks the browser's own form | Our own small `Form`, used in four places |
| Half of the board was missing under a panel | The browser hid part of the drawing behind a solid panel | Build the panel another way |
| Long roadmap names touched each other | The space was right for some counts, not for others | Tested at every count from 2 to 11 |

## Bugs in saving, found before you had it

| What happened | The fix |
| --- | --- |
| A sample roadmap you deleted came back on a new phone | An untouched sample never comes back over your own list |
| The first daily copy was made too early and was half full | The copy is made only from things of an earlier day |
| A new device could replace your roadmap's name or logo | What your phone had first always wins |

## The scrollTo bug, line by line

@code src/chat/Chat.jsx :: // The braces matter :: ^} :: Without the braces, the function would give back whatever `scrollTo` returns. React then tries to run that as a clean-up step, and the screen breaks.

This one is worth remembering, because nobody changed our code. The browser changed. That is why the notes for later sessions mention it.

## The panel that closed itself

@code src/ui/Sheet.jsx :: onPointerDown :: onClick :: The first line remembers whether the finger went **down** outside the panel. The second closes only if that is true.

## Sometimes the test is wrong

Several "bugs" were faults in the test itself. Once, a test tapped 0 seconds after a drag, which no person can do. Another time it tapped a hidden menu. So the first question is always: **is the app wrong, or is the test wrong?**

## How to report a bug

@ex text :: a good report
Where: Chela on my phone, Roadmap, GENAI, day 3.
What I did: tapped Done.
What I expected: a tick.
What happened: nothing. No message.
Again: yes, three times. After closing the app too.
Picture: attached.
@end

@miss
- "It is not working." Which screen? Which tap?
- Fixing two things at once. Then you do not know which one helped.
- Saying "fixed" because the message went away. Try the same steps again.

@do Find something in Chela that annoys you, even a small thing. Write a report with the six lines above. Keep it for the next message to Claude.

@subject **Closest subject: OS**, operating systems. Several of these bugs are about **events and timing**: one tap that counted as two, a picture drawn too late, a daily copy made too early. In OS, look for "race condition": the result depends on what happens first. Finding bugs itself belongs to software testing.

@interview "One bug appeared although nobody had changed our code. A newer Chrome made `scrollTo` give back a value, and React tried to run that value as a clean-up step. The fix was a pair of braces, and the notes now warn about it."

@quiz
? What is a bug?
= The program does something other than what we meant.
? Why did the `scrollTo` bug appear although our code had not changed?
= The browser changed: `scrollTo` began to give back a value.
? Name two lines a good bug report must have.
= For example, what you did and what happened. Also where, what you expected, whether it repeats, a picture.
? Why do we write a test after fixing a bug?
= So the same bug cannot come back without anybody noticing.
