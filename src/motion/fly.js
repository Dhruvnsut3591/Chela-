import { MOTION } from './timings.js'
import { calm } from './calm.js'

export const fade = (el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MOTION.menu })

const shift = (from, to) =>
  `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`

// The logo grows out of the orbit into the chat header.
export function flyIn(el, from) {
  if (calm.on || !from?.width) return
  el.animate([{ transform: shift(from, el.getBoundingClientRect()) }, { transform: 'none' }], {
    duration: MOTION.agent,
    easing: 'cubic-bezier(.25, 1.12, .45, 1)',
  })
}

// Going back, a copy of the logo shrinks into the orbit and fades away.
export function flyBack(copy, from, to) {
  if (calm.on || !copy || !to?.width) return
  copy.classList.add('fly')
  Object.assign(copy.style, {
    left: `${to.left}px`,
    top: `${to.top}px`,
    width: `${to.width}px`,
    height: `${to.width}px`,
  })
  document.body.append(copy)
  copy.animate(
    [
      { transform: shift(from, to), opacity: 1 },
      { opacity: 1, offset: 0.75 },
      { transform: 'none', opacity: 0 },
    ],
    { duration: MOTION.agent, easing: 'cubic-bezier(.3, 0, .3, 1)' },
  ).onfinish = () => copy.remove()
}
