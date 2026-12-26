# Programming basics 2: lists, objects and waiting | 25 min | extra
@goal You can read code that works with lists and objects, and explain what `await` waits for.
@like A shelf and a form. A list is a shelf with things in a row. An object is a filled-in form: each line has a label and an answer.
@first Read [[basics-1]] first.

## Lists

A list is called an **array** and is written with square brackets.

@ex js :: a list of days
const days = ['Op-amp', 'Schmitt trigger', 'Filters']
days[0]        // 'Op-amp', because counting starts at 0
days.length    // 3
@end

## Objects

An **object** holds facts with names, in curly brackets.

@ex js :: one day of a roadmap
const day = { title: 'Op-amp', done: true, minutes: 10 }
day.title                             // 'Op-amp'
const later = { ...day, done: false } // a copy of day, with one thing changed
@end

The three dots mean "everything from here". Our store uses them all the time: copy the old data, change one part. The old one stays as it was. That makes Undo and comparing easy.

## Working through a list

@vis list_ops

@ex js :: three helpers you will see everywhere
const list = [{ t: 'Op-amp', done: true }, { t: 'Filters', done: false }]

list.filter((d) => d.done)        // keep only the done ones
list.map((d) => d.t)              // make a new list: ['Op-amp', 'Filters']
list.findIndex((d) => !d.done)    // the place of the first one that is not done: 1
@end

`!` means "not". The third line is almost exactly how Chela finds the next day ([[roadmaps]]).

## Waiting for slow things

Reading a file or asking a server takes time. JavaScript does not stop everything meanwhile. It gives you a **promise**: "the answer will come". With `await` you wait for it, inside a function marked `async`.

@ex js :: ask a server, and be ready for failure
async function getWeather(city) {
  try {
    const answer = await fetch('https://example.com/weather?city=' + city)
    return await answer.json()
  } catch {
    return { problem: 'No internet. Try again later.' }
  }
}
@end

- `fetch` sends a request over the internet.
- `try` and `catch`: if anything inside `try` goes wrong, continue at `catch`. Without it, the app could break.

This is the n8n flow you built: get the weather, then go on.

## Files share with each other

`export` lets other files use something. `import` brings it in. At the top of any file you see what it needs from others. That is the fastest way to understand what a file does.

## Types: a safety net we do not use

**TypeScript** is JavaScript with labels such as "this must be a number". It catches many mistakes before the app runs. Chela is plain JavaScript, because it is small and has many tests. Bigger teams usually choose TypeScript.

@miss
- Forgetting `await`. Then you hold the promise, not the answer.
- Changing the old list instead of making a new one. The screen may not notice.
- Reading a long line at once. Break it at every dot.

@do Write a list of your last five videos as objects with `title` and `views`. Then write, in words, what `filter` and `map` would do to it.

@app **Yes, now.** `map`, `filter`, the three dots and `await` are in almost every file. TypeScript: **not at the moment**.

@quiz
? What does `days[1]` give for the list Op-amp, Schmitt trigger, Filters?
= Schmitt trigger, because counting starts at 0.
? What does `{ ...day, done: false }` make?
= A copy of `day` in which `done` is `false`. The old one is unchanged.
? What is the difference between `map` and `filter`?
= `map` changes every item. `filter` keeps some of them.
? Why do we use `try` and `catch` around a request?
= The internet can fail. Then the app shows a message and does not break.
