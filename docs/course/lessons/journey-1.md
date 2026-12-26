# Our journey, part 1: from an idea to an approved design | 20 min | app
@goal You can retell how Chela got its plan and its look, and explain why each big change was made.
@like Making a video. The final cut looks obvious, but behind it are a rough script, three rejected thumbnails and one lucky idea.

This lesson joins two conversations: the chat where we planned, and the Claude Code chat where the app was built.

@vis journey1 | All times are Indian time.

## The plan changed four times

| At first | Later | Why it changed |
| --- | --- | --- |
| Use your ChatGPT and Claude accounts inside the app | Use an API from a model with a free plan | A subscription does not cover use inside your own app |
| No real widgets | Real widgets, later | Capacitor can wrap the same app as an Android app |
| Three sections, no n8n, my smaller plan | Six agents with n8n, ChatGPT's plan | You said: "I want to be a orchestrator" |
| Database and login in phase 1 | Login in Stage 3, just before real AI | Sample answers need no lock. Real AI does |

An **orchestrator** decides which helper does which job, and in what order. That word shaped the whole project.

## The look went through five versions

1. **Retro matchbox.** From your own prompt: navy, cream, orange, a 1970s control panel. You saw the first picture and said "Change the look".
2. **Particles.** Futuristic dots that move around your finger.
3. **A cute robot in new colours.** You said it looked "cartonish".
4. **A human face made of dots.** You picked it from a page of 54 designs. In dots, it looked rough. You said "robot look ugly".
5. **The clean robot head.** Neat rows of dots, a visor, two calm eyes. This one stayed.

@shots design/screenshots/home-dark.png | The Home design you approved on 23 December, dark ;; design/screenshots/study-light.png | Study chat design, light ;; design/screenshots/roadmap-dark.png | Roadmap design, dark

@space The first retro matchbox picture was never saved in the project, so it cannot be shown here.

## Why drawing first was cheap

Rejecting a picture costs minutes. Rejecting a finished app costs days. In about 20 minutes on 23 December you rejected three looks. No app code was lost, because none had been written.

## The best rule from this time

Your prompt was good, and the first review found six gaps in it. One was: "Anyone who finds your link could use up your free limits." That gap became the rule **login before real AI**.

@code CLAUDE.md :: Never put passwords :: It must be free :: Rules from your first prompt still guide every session. The file `CLAUDE.md` is read at the start of each one.

@miss
- Starting with code before you have seen a picture.
- Saying only "make it better". "Futuristic, dots move around my finger, not a cartoon" worked at once.
- Feeling bad about changing your mind. Change it early, while it is cheap.

@do Think of your next video series. Write its goal in one line, one thing it must have and one thing it must not have. That is a small design brief.

@subject **Closest subject: system design.** Collecting wishes is called **requirements gathering**, and trying a picture before the real thing is called **prototyping**. Both also belong to software engineering.

@interview "The project began with pictures, not with code. In about 20 minutes I rejected three looks, and nothing was lost, because no code existed yet. A review of my first plan also found a gap: strangers with the link could use up my free AI limit. So login had to come before the real AI."

@quiz
? Why was the retro look dropped?
= You saw the first picture and wanted something futuristic instead.
? Which sentence of yours brought n8n back into the plan?
= That you want to be an orchestrator.
? Why does login come before real AI?
= The app link is public. Without a login, a stranger could use up your free AI limit.
? What is an orchestrator?
= Someone who decides which helper does which job, and in what order.
