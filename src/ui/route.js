import { useSyncExternalStore } from 'react'
import { NAMES } from '../art/agents.js'

// The screen is kept in the address (#agent-study), so the phone's back button works.
// home, agent-NAME, chat-ID, roadmap, roadmap-ID, drafts, drafts-skills, drafts-chats, drafts-work
const OLD = { study: 'agent-study', assistant: 'agent-assistant', skills: 'drafts' }
const PARTS = ['skills', 'chats', 'work']
const agents = Object.fromEntries(NAMES.map((n) => [n.toLowerCase(), n]))

export function readRoute(hash) {
  const text = OLD[hash] || hash
  const cut = text.indexOf('-')
  const [name, id] = cut < 0 ? [text, ''] : [text.slice(0, cut), text.slice(cut + 1)]
  const fine =
    (name === 'agent' && agents[id]) ||
    (name === 'chat' && id) ||
    name === 'roadmap' ||
    (name === 'drafts' && (!id || PARTS.includes(id)))
  if (!fine) return { screen: 'home', name: 'home', id: '' }
  return { screen: text, name, id: name === 'agent' ? agents[id] : id }
}

let route = readRoute(location.hash.slice(1))
let depth = 0
const listeners = new Set()

// Where each screen was scrolled to, and where the moving logo was on the last screen.
export const places = {}
// from: where it was in a drawing, when it was not a real logo on the page.
export const left = { screen: null, rect: null, logo: null, from: null }

history.scrollRestoration = 'manual'
addEventListener('hashchange', () => {
  const next = readRoute(location.hash.slice(1))
  if (next.screen === route.screen) return
  const spot = document.querySelector('.screen:not([hidden]) [data-fly]')
  Object.assign(left, {
    screen: route.name,
    rect: spot?.getBoundingClientRect(),
    logo: spot?.cloneNode(true),
  })
  places[route.screen] = scrollY
  route = next
  listeners.forEach((f) => f())
})

export function goTo(next) {
  if (next === route.screen) return
  depth++
  location.hash = next
}

// Go back the way we came, or to the screen above this one if the app was opened here.
export function goBack(above = 'home') {
  if (depth > 0) {
    depth--
    const here = route
    history.back()
    // Inside another page, going back can be blocked. Then open the screen above directly.
    setTimeout(() => here === route && location.replace(`#${above}`), 300)
  } else location.replace(`#${above}`)
}

export const useRoute = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => route,
  )
