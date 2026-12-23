import { useEffect, useLayoutEffect } from 'react'
import { calm } from './motion/calm.js'
import { onColours, readColours } from './art/colours.js'
import { useStore } from './data/store.js'
import { places, useRoute } from './ui/route.js'
import { Toast } from './ui/Toast.jsx'
import { Home } from './home/Home.jsx'
import { Chat } from './chat/Chat.jsx'
import { RoadmapList } from './roadmap/RoadmapList.jsx'
import { getOrbit } from './roadmap/orbit.js'
import { Roadmap } from './roadmap/Roadmap.jsx'
import { Board } from './drafts/Board.jsx'
import { getBoard } from './drafts/board.js'
import { Skills } from './drafts/Skills.jsx'
import { Chats } from './drafts/Chats.jsx'
import { Work } from './drafts/Work.jsx'

const DRAFTS = { '': Board, skills: Skills, chats: Chats, work: Work }

export function App() {
  const { screen, name, id } = useRoute()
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

  // Get the two big 3D scenes ready quietly, so they open at once later.
  useEffect(() => {
    const timers = [setTimeout(getOrbit, 2500), setTimeout(getBoard, 4000)]
    return () => timers.forEach(clearTimeout)
  }, [])

  // A roadmap opens at today the first time. Every other screen opens where you left it.
  useLayoutEffect(() => {
    if (name !== 'roadmap' || !id || places[screen] != null) scrollTo(0, places[screen] || 0)
  }, [screen])

  const Draft = name === 'drafts' && DRAFTS[id]
  // Home stays in memory, so the robot does not have to be built again.
  return (
    <div className="app">
      <Home hidden={name !== 'home' && name !== 'agent'} agent={name === 'agent' ? id : null} />
      {name === 'chat' && <Chat key={id} id={id} />}
      {name === 'roadmap' && (id ? <Roadmap key={id} id={id} /> : <RoadmapList />)}
      {Draft && <Draft />}
      <Toast />
    </div>
  )
}
