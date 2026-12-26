# Dots, 3D and motion | 20 min | app
@goal You can explain how a 3D robot is made of dots, what "60 frames a second" means, and why Chela can draw fewer dots on a slow phone.
@like A newspaper photo. From far away you see a face. Close up you see only dots, big ones for dark parts and small ones for light parts. Printers call this a halftone.

You do not need this lesson to use or change Chela. It is here because it is the part people ask about.

@shots home-dark | Home, dark ;; drafts-dark | The board, dark ;; orbit | The orbit of roadmaps, light

## From a shape to a dot

@vis dots_flow

There is no drawing of the beagle in the project. There is a description in math: a ball here, a longer shape there, joined softly. For every dot on the screen, one ray of light is sent into that scene. The answer, how bright, becomes the size of the dot.

@code src/dots/halftone.js :: ^// Draws a true 3D scene :: ^// the ray's answer :: The idea in the file's own words.

This runs on the **graphics chip**, or GPU. Your main processor does one thing after another, very fast. The graphics chip does thousands of small, equal jobs at the same time. Thousands of dots suit it well. A small program for that chip is called a **shader**.

## What "60 frames a second" means

A moving picture is many still pictures. Each one is a **frame**. At 60 a second, movement looks smooth, and the phone has about 16 thousandths of a second for each.

| Test on a computer slowed down 4 times | Frames a second |
| --- | --- |
| First design, after the fix | 56 to 60 |
| Home and Drafts, new look | about 40 |
| Other screens, new look | 57 to 60 |
| Roadmap orbit | 23 to 29 |

That computer had no graphics chip, so your phone does better. You said on 24 December: "everything is working smoothly".

## Help for slow phones

@code src/dots/stage.js :: ^  function measure :: ^  } :: Counts slow frames. If more than 25 of 60 are slow, dots become bigger and fewer.

This is **graceful degradation**: on a weak phone the app gets simpler, not broken. A phone without 3D support still shows the names, and they still open.

## All timings in one file

@code src/motion/timings.js :: ^export const MOTION :: ^} :: 1000 means one second. Want the beagle to hop faster? Change one number.

## Calm mode

Movement makes some people feel sick. Phones have a setting for less motion. Chela respects it, and has its own switch.

@code src/motion/calm.js :: ^export const calm :: ^  }, :: Calm is on if the phone asks for it **or** you chose it.

The words in a chat never move, in any mode. That rule is in the design notes, because people read there.

@miss
- "More animation is better." Each movement should say something: this opened, that was saved.
- Judging speed only on a new phone. Test on an old one.
- Drawing while the app is in the background. Chela stops then, to save battery.

@do Open Settings, switch Motion to Calm, and open Drafts and an agent. Which movements are gone? Which one do you miss most? That one is probably useful.

@subject **Closest subject: OS.** The main processor does one thing after another, the graphics chip does thousands of small equal jobs together. That is **parallel processing**. The 16 thousandths of a second for each frame are a **deadline**, as in real-time systems. The drawing itself belongs to computer graphics.

@interview "The robot is a real 3D scene, drawn as dots by the graphics chip, without a 3D library. In a test, drawing the dots one by one dropped to about 41 to 47 frames a second. Moving the work to the graphics chip brought back 56 to 60. On a slow phone, the app draws fewer dots."

@quiz
? What decides how big a dot is?
= How bright that spot of the 3D scene is.
? What is a frame?
= One still picture of a moving scene. About 60 a second look smooth.
? What does Chela do on a slow phone?
= It draws bigger and fewer dots.
? In which file would you change the speed of the beagle?
= `src/motion/timings.js`.
