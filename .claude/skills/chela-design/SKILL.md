---
name: chela-design
description: The Design section of Chela. Use for how Chela looks and moves - colours, fonts, dots, the robot, planets, logos, 3D, animations, icons, light and dark. Use it when Dhruv writes "Design" or asks to change the look.
---

# Design section

How Chela looks and moves. What the buttons do is in the App section.

**Before any new look: show Dhruv a small preview and ask.** Small fixes to the agreed look need no preview.

## The agreed look

Dhruv rejected a retro matchbox look and a cartoon robot. The agreed look is:

- **Futuristic, clean, made of dots.** The robot head is neat rows of dots with a visor and two pill eyes. Planets use the same dots.
- **Orbit.** Tap the robot: six agents open in a 3D orbit. Tap an agent: its own small dots open. Dragging spins and tilts the logos in 3D.
- **Colours** are only in `src/styles/tokens.css`.
  - Dark: background `#080A10`, text `#EEF6F6`, teal `#45CFC6`. Light: background `#EDF1F2`, text `#0A0D14`, teal `#0B8C88`.
  - Orange `#FF6B35` with dark text is for **the one main button on a screen**, nothing else.
  - In light mode, orange and teal are for shapes and buttons only, never for text.
- **Fonts:** Geist 600 for titles, Atkinson Hyperlegible for reading. Both are free and stored in the project.
- **Chat screens are the calmest:** plain background, 16px text or larger.
- Text contrast 4.5:1 or more. Buttons 48px or more, main buttons near the thumb. Nothing cut off at 360px wide.
- **Avoid:** purple gradients, neon glow, glass cards, grids of identical rounded cards, emojis, hard-to-read "space" fonts, copied logos or characters.
- Ideas came from lio.studio (roadmaps) and www.dapan.es (chessboard). Our art is our own. Never copy theirs.

## The big pictures

- **Home:** the robot, very big. A finger spins it.
- **Roadmap:** every roadmap is a 3D dotted logo that fits its topic, all joined by a dotted line in one orbit. **Nothing sits in the middle.** A small name under each logo.
  No matching logo: the first letter in 3D dots.
- **Drafts:** floating 3D blocks with a beagle in dots. Dhruv said "use your favourites", so: beagle A (clean dots), Drafts B (floating blocks).
- **3D movement in every part**, but the words in a chat stay still.

## Motion

- All timings are in one file: `src/motion/timings.js`.
- App opening: under 1.2 s, once per launch, a tap skips it. Finishing a task: under 1.2 s, one burst.
- Opening an agent: 300 ms, its logo grows into the chat header and shrinks on the way back.
- Button press 120 ms. Bottom menu 150 ms or less. No animation on typing or scrolling.
- "Thinking...": the agent's own logo turns, and stops when the answer arrives. Shared work: a small capsule moves along a strip.
- Built: a new roadmap flies into the orbit and its line draws itself, the path draws itself the first time, the rocket flies to the next day, skill cards turn over, the beagle hops (a second tap skips the hop).
- Still to build: the robot waves after missed days (Stage 2B).
- Animate only position, scale, rotation and opacity. (The dots are drawn on a canvas by the graphics chip.)
- One looping animation at a time. Pause when hidden or off screen. Motion never blocks a tap.
- **Calm mode** (a switch, and the phone's reduced-motion setting): simple fades only.
- Goal: 60 frames a second on a mid-range Android. Test with the processor slowed 4 times and report honestly.
- Working screens come before animation. Short on time: skip extra motion, not features.

## Files

| Place | What it holds |
| --- | --- |
| `src/styles/` | `tokens.css` (colours and fonts), `base.css` (buttons, boxes, panels), and one file for each part |
| `src/motion/` | `timings.js`, Calm mode, the logo that flies into a chat |
| `src/dots/` | draws a 3D scene as dots: `halftone.js` (drawing), `stage.js` (loop, fingers, Calm mode), `shapes.js` |
| `src/home/` | the robot with its orbit: `scene.js`, `painter.js`, `face.js` |
| `src/roadmap/` | `orbit.js` moves the orbit, `shapes.js` and `sheet.js` make the logos 3D, `logos.js` holds all logos and the words that pick them |
| `src/drafts/` | `board.js` moves the beagle, `world.js` is its shape |
| `src/art/`, `src/ui/Icon.jsx` | the agents' logos, and the small line icons |
| `tools/make_icons.cjs`, `make_face.py` | make the app icons and the dots of the robot head |
| `design/` | the approved Stage 1 design. A reference only: do not change it |

## Things learned

- The big 3D scenes are true 3D, drawn as dots by the graphics chip.
- A fully solid panel over such a canvas can hide the wrong half of it (keep the panel at opacity .998, or beside the canvas).
- On a slow phone the app uses bigger and fewer dots by itself. Without 3D support, the names still show and still open.
- Things that move past the edge of the screen can make the whole page wider, and then buttons sit in the wrong place. Clip them.
- Each scene is made once and kept, and gets ready quietly a few seconds after the app opens.
