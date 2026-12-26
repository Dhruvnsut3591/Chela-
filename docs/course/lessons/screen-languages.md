# The three languages of a screen: HTML, CSS and JavaScript | 25 min | app
@goal You can look at a piece of our code and say which of the three languages it is and what job it does.
@like A person. Bones give the shape, clothes give the look, muscles make movement. A screen has the same three layers.
@first You met the words "variable" and "function" in [[basics-1]]. If they feel new again, look there first.

@vis page_layers

## The three layers

**HTML** is a list of what is on the page. Each thing is written as a **tag**, such as `<button>Next</button>`.

**CSS** says how it looks: colours, sizes, places.

**JavaScript** is a real programming language. It decides what happens when you tap, and it can change the other two.

## CSS in Chela: all colours in one place

A name that starts with two dashes is a **CSS variable**: a value with a name. Change it once and every screen follows.

@code src/styles/tokens.css :: --main: :: --ink :: `light-dark(a, b)` holds two colours: the first for the light look, the second for the dark look. If someone wrote colours straight into every screen instead, one change of teal would mean hundreds of edits.

## JavaScript and HTML together: JSX

Our screens are written in **JSX**. It looks like HTML, but it lives inside JavaScript. This is the whole bottom menu:

@code src/ui/Nav.jsx :: const MENU :: ^} :: One list and one function make the menu.

Read it in three steps.

1. `MENU` is a list with three items. Each item has a short name for the code and a word for you.
2. `MENU.map(...)` goes through the list and makes one `<button>` for each item.
3. `onClick={() => goTo(id)}` means: when this button is tapped, go to that screen.

@vis jsx_to_screen | A list goes in, buttons come out. A fourth menu item would need one new line.

A function that gives back a piece of screen is called a **component**. `Nav` is a component. So is every screen in Chela. The name starts with a capital letter, and you use it like a tag: `<Nav />`.

## How to recognise a file by its ending

| Ending | Language | Example |
| --- | --- | --- |
| `.html` | HTML | `index.html` |
| `.css` | CSS | `src/styles/tokens.css` |
| `.js` | JavaScript without screens | `src/roadmap/plan.js` |
| `.jsx` | JavaScript with screen parts | `src/ui/Nav.jsx` |
| `.sql` | SQL, the language of databases | `database/saved.sql` |
| `.md` | Markdown: plain notes with simple marks | `CLAUDE.md` |

@miss
- Thinking you must learn to write all three. For now, learn to recognise them. Reading comes long before writing.
- Asking for "a CSS change" when you want new behaviour. Say what you see and what you want. Claude chooses the language.
- Being afraid of brackets. `{ }` groups things, `( )` holds what a function gets, `[ ]` is a list.

@do On paper, write a menu list like `MENU` for a shop with four sections. Then write in words what `map` would make from it.

@subject **DSA**, data structures and algorithms. A page is a **tree**: the page holds a menu, and the menu holds three buttons. `MENU` is a list, also called an **array**, and `map` goes through it once from start to end.

@interview "The screens are made of React components, which are functions that give back a piece of screen. The bottom menu, for example, is one list with three items, and the code makes a button from each item. A fourth item would need one new line."

@quiz
? Which language changes the colour of a button?
= CSS.
? What does `MENU.map(...)` do in our menu?
= It makes one button for each item in the list.
? What is a component?
= A function that gives back a piece of screen, such as `Nav`.
? Why are all colours in one file?
= One change there changes every screen, so the look stays the same everywhere.
