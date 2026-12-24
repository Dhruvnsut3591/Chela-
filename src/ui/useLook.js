import { useEffect, useLayoutEffect } from 'react'
import { onColours, readColours } from '../art/colours.js'
import { useStore } from '../data/store.js'
import { calm } from '../motion/calm.js'

// Uses your choices in Settings (light or dark, full or calm) on every screen.
export function useLook() {
  const look = useStore((s) => s.look)
  const motion = useStore((s) => s.motion)

  useLayoutEffect(() => {
    const root = document.documentElement
    if (look === 'auto') delete root.dataset.theme
    else root.dataset.theme = look
  }, [look])
  useLayoutEffect(() => {
    calm.choose(motion === 'calm')
  }, [motion])

  // The bar at the top of the phone takes the same colour as the app.
  useEffect(() => {
    const paint = () => (document.querySelector('meta[name=theme-color]').content = readColours().paper)
    paint()
    return onColours(paint)
  }, [])
}
