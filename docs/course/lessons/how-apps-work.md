# How an app works, from zero | 20 min | app
@goal You can name the six parts of an app (frontend, backend, database, API, login, hosting) and point to each one in Chela.
@like A restaurant. You sit in the dining room, a waiter carries your order, the kitchen cooks, the store room keeps the food, a guard checks who comes in, and all of it stands in a building.

An app is only a set of instructions. Some run on your phone, some on other computers. Each part has one job.

@vis restaurant | The first explanation you got on 22 December used this same restaurant.

## The six parts

| Simple words | Technical word | In Chela |
| --- | --- | --- |
| What you see and tap | **Frontend** | Everything in the folder `src`. It runs on your phone |
| The hidden part that does work | **Backend** | One function in our database, plus Supabase's login service |
| Where things are kept | **Database** | Two tables at Supabase, a company that rents out databases |
| The way two programs talk | **API** | The fixed address where Chela sends "here is what changed" |
| Proof that it is you | **Login**, or authentication | Email and password |
| The computer that gives the app to your phone | **Hosting** | Render, at chela-orbit.onrender.com |

A **server** is a computer that waits for requests and answers them. Render and Supabase are both servers. The kitchen of a restaurant does not come to your table, and a server's secrets do not come to your phone.

## Chela on one page

@vis today_map | Solid border: working today. Dashed border: not connected yet.

Notice that your phone is on top. Chela saves on the phone first and works without internet. Many apps do the opposite: they show nothing until a server answers.

## What happens when you open Chela

1. You tap the icon. Chrome opens Chela from a copy kept on your phone.
2. If there is internet, it asks Render whether a newer version exists.
3. Chela reads your saved things from the phone and draws the robot.
4. A moment later it asks Supabase: "Is there anything new?"

You see the robot after step 3. Step 4 happens quietly.

## A real example: the first file

This is the page Chrome opens first. It is almost empty. One box named `root` waits, and the last line loads the real app into it.

@code index.html :: <body> :: </body> :: `<div id="root">` is the empty box. `main.jsx` fills it. Without this file Chrome has nothing to open.

@miss
- "The app is on Render, so it needs internet." Render only delivers it. After the first visit a copy lives on your phone.
- "The database makes the app clever." A database only remembers. Clever answers need an AI model.
- Mixing up GitHub and Render. GitHub keeps the code. Render shows the finished app.

@do Turn on airplane mode and open Chela. Tick nothing, only look around. Write down which of the six parts you are using without internet.

@subject **Computer networks.** Your phone is the **client**: it asks. Render and Supabase are **servers**: they answer. In your book, look for "client-server model" and "HTTP".

@interview "Chela is my personal web app. I planned and tested it, and Claude Code wrote the code. The frontend runs on my phone, Render gives out the files, and Supabase does the login and keeps the database. It saves on the phone first, so it also opens without internet."

@quiz
? Which part of an app do you see and tap?
= The frontend.
? What is the difference between GitHub and Render?
= GitHub keeps the code and its history. Render builds the app and gives it to phones.
? Why does Chela still open in airplane mode?
= A copy of the app and your saved things are on the phone.
? In the restaurant, what is an API?
= The waiter. It carries a request to another program and brings the answer back.
