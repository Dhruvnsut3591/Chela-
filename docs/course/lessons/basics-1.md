# Programming basics 1: values, choices and functions | 25 min | extra
@goal You can read five lines of simple JavaScript aloud in plain English.
@like A recipe. "Take 2 eggs" is a value. "If the pan is hot, add oil" is a choice. "Make the sauce, see page 12" is a function: a small recipe with its own name.

@vis prog1 | Almost every program is this: something comes in, a choice is made, work is done, something comes out.

## Values, and names for them

A **value** is a piece of data. A **variable** is a name for a value.

@ex js :: names for values
const name = 'Dhruv'      // text, called a string
const daysDone = 12       // a number
const isTired = true      // yes or no, called a boolean
let missed = 0            // let: this one may change later
missed = missed + 1       // now it is 1
@end

- `const` means: this name keeps its value. `let` means: it may change.
- `=` does not mean "is equal". It means "put the right side into the name on the left".
- Everything after `//` is a **comment**: a note for people.

## Choices

@ex js :: if and else
if (missed === 0) {
  say('Great, day 13 is next.')
} else if (missed < 3) {
  say('Welcome back. Same day, no rush.')
} else {
  say('Welcome back. Let us start with 10 minutes of revision.')
}
@end

`===` asks: are these two the same? The answer is `true` or `false`. `<` means smaller than.

There is a short form for small choices: `isTired ? 'easy' : 'free'`. Read it as: is he tired? Then easy, otherwise free. You will see `? :` often in our screens.

## Functions

A **function** is a small machine with a name. You put something in, it gives something back.

@ex js :: the same function, written in two ways
function minutesFor(type) {
  if (type === 'easy') return 10
  return 45
}

const minutesFor2 = (type) => (type === 'easy' ? 10 : 45)

minutesFor('easy')   // gives 10
@end

- `type` is the **parameter**: a name for whatever comes in.
- `return` gives the answer back and ends the function.
- `=>` is a shorter way to write the same thing. Our code uses it a lot.

Why functions? You write a thing once, give it a good name, and use it everywhere. If a rule changes, you change one place.

## Reading trick

Read code from the inside to the outside, and say what each name stands for. `say(textFor(daysMissed))` becomes: take the days missed, find the text for it, show it.

@miss
- `=` and `===` are different. One puts, the other asks.
- Text needs quotes. `easy` is a name, `'easy'` is a text.
- Counting from 1. Programs count from 0, so the first item is number 0.

@do Open Chrome on your laptop, press F12, open Console, and type `2 + 3`, then `'2' + '3'`. Why are the answers different?

@app **Yes, now.** Every file in `src` uses these ideas. You need to read them, not write them.

@quiz
? What is the difference between `const` and `let`?
= `const` keeps its value. `let` may change.
? What does `===` do?
= It asks whether two values are the same.
? What does `return` do?
= It gives the answer back and ends the function.
? What does `isTired ? 'easy' : 'free'` give when `isTired` is `false`?
= `'free'`.
