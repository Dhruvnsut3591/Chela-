# Testing, speed and weak internet | 25 min | extra
@goal You can choose the right kind of test, measure how fast an app opens, and plan for a train with bad internet.
@like Testing a bridge. First each screw, then one car, then a truck in a storm. Nobody starts with the storm, and nobody stops at the screw.

[[run-and-publish]] showed how Chela is tested. This lesson shows what comes next when an app gets more users.

@vis test_pyramid | Many small tests at the bottom, few slow ones at the top. The numbers are ours.

## Which test for which question

| Question | Kind of test |
| --- | --- |
| Is this rule right? | Small test, called a **unit test** |
| Do two parts work together? | **Integration test**, for example app and database |
| Can a person finish the job? | Tap test, also called **end-to-end test** |
| Did something old break? | All of them again. That is **regression testing** |
| Does it feel right? | A person with a real phone |

@ex js :: a small test, first the wish, then the check
test('two missed days ask for a short revision', () => {
  assert.equal(planAfterMissing(2), 'revision')
  assert.equal(planAfterMissing(0), 'normal')
})
@end

Good test numbers sit at the edges: 0, 1, the limit, and one more than the limit. Most bugs live there.

## Speed: what to measure

People leave when they wait. Three numbers say most of it:

- **How much must be downloaded.** Chela's code is 442 KB. Packed for sending it is about 179 KB. The login part, 23 KB more, comes in its own piece.
- **When the first useful thing appears.**
- **How fast a tap gets an answer.** Below 0.1 seconds feels like "at once".

Chrome has a tool for this: press F12, then **Lighthouse**. It gives points and says what to fix. Our records show no Lighthouse run of the live app yet.

### The usual reasons for a slow app

1. Pictures that are too big. A photo of 4000 pixels shown 300 wide wastes nearly everything.
2. Too much code at the start. Load a part only when it is needed. This is called **lazy loading**.
3. Asking the server ten small questions, not one.
4. Drawing things nobody sees.

## Weak internet is normal

On a train, internet is not on or off. It is slow, then gone, then back.

| Situation | A good app |
| --- | --- |
| No internet | Opens, shows saved things, says so in one line |
| Slow | Reacts at once and sends later |
| Breaks in the middle | Tries again, with longer pauses |
| Comes back | Sends what waited, once |

Chela does this for your ticks and chats ([[database]]). Real AI answers will need the internet. So the app must say it kindly and keep your question.

You can pretend: in Chrome press F12, open **Network**, and choose a slow connection or **Offline**.

## Many screens

Phones are 320 to 450 wide, tablets more than 700. Test the smallest, the biggest, and one with large text switched on in the phone settings. Also turn the phone sideways.

@miss
- 100 tests that all check the easy case.
- Testing only on your own fast phone, in your room, on Wi-Fi.
- Making things faster without measuring first.

@do On your phone, open Chela, switch on airplane mode, and use three parts of it. Write down each message you see. Is each one true and kind?

@app **Partly now.** Small tests, tap tests and offline use are there. **Later:** a test on a cheap real phone, a Lighthouse run, and a test with large text.

@quiz
? What is the difference between a unit test and an end-to-end test?
= A unit test checks one rule. An end-to-end test uses the app like a person.
? Which numbers are the best ones to test?
= Those at the edges: 0, 1, the limit and one more.
? What does lazy loading mean?
= A part is loaded only when it is needed.
? What should an app do when the internet breaks in the middle?
= Keep the data, try again with longer pauses, and send it once.
