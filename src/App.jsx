import { useEffect, useLayoutEffect } from 'react'
import { calm } from './motion/calm.js'
import { onColours, readColours } from './art/colours.js'
import { useStore } from './data/store.js'
import { places, useScreen } from './ui/route.js'
import { Toast } from './ui/Toast.jsx'
import { Home } from './home/Home.jsx'
import { Chat } from './chat/Chat.jsx'
import { Roadmap } from './roadmap/Roadmap.jsx'
import { Skills } from './skills/Skills.jsx'

export function App() {
  const screen = useScreen()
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

  useLayoutEffect(() => {
    if (screen !== 'roadmap' || places.roadmap != null) scrollTo(0, places[screen] || 0)
  }, [screen])

  // Home stays in memory, so the robot does not have to be built again.
  return (
    <div className="app">
      <Home hidden={screen !== 'home'} />
      {screen === 'study' && <Chat agent="Study" />}
      {screen === 'assistant' && <Chat agent="Assistant" />}
      {screen === 'roadmap' && <Roadmap />}
      {screen === 'skills' && <Skills />}
      <Toast />
    </div>
  )
}
