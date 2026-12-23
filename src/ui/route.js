import { useSyncExternalStore } from 'react'

// The screen is kept in the address (#study), so the phone's back button works.
const SCREENS = ['home', 'study', 'assistant', 'roadmap', 'skills']
const read = () => (SCREENS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home')

let screen = read()
let depth = 0
const listeners = new Set()

// Where each screen was scrolled to, and where the moving logo was on the last screen.
export const places = {}
export const left = { screen: null, rect: null, logo: null }

history.scrollRestoration = 'manual'
addEventListener('hashchange', () => {
  const next = read()
  if (next === screen) return
  const spot = document.querySelector('.screen:not([hidden]) [data-fly]')
  Object.assign(left, { screen, rect: spot?.getBoundingClientRect(), logo: spot?.cloneNode(true) })
  places[screen] = scrollY
  screen = next
  listeners.forEach((f) => f())
})

export function goTo(next) {
  if (next === screen) return
  depth++
  location.hash = next
}

// Go back the way we came, or to Home if the app was opened on this screen.
export function goBack() {
  if (depth > 0) {
    depth--
    const here = screen
    history.back()
    // Inside another page, going back can be blocked. Then open Home directly.
    setTimeout(() => screen === here && location.replace('#home'), 300)
  } else location.replace('#home')
}

export const useScreen = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => screen,
  )
