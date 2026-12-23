import { useState } from 'react'
import { titleOf } from '../add/items.js'
import { Logo3 } from '../art/Logo3.jsx'
import { skillById } from '../ai/skills.js'
import { takeOut } from '../chat/send.js'
import { useStore } from '../data/store.js'
import { Icon } from '../ui/Icon.jsx'
import { goTo } from '../ui/route.js'
import { say } from '../ui/say.js'
import { Tilt } from '../ui/Tilt.jsx'
import { Part, when } from './Part.jsx'

const PAGE = 40

export function Chats() {
  const all = useStore((s) => s.chats)
  const [most, setMost] = useState(PAGE)
  const chats = all.filter((c) => c.turns.length).sort((a, b) => b.at - a.at)

  return (
    <Part
      title="Chat history"
      about={`${chats.length} ${chats.length === 1 ? 'chat' : 'chats'}`}
      className="chats"
    >
      {chats.length === 0 ? (
        <div className="nothing">
          <h2>No chats yet</h2>
          <p>Every chat you start is kept here, so you can carry on later.</p>
          <button className="big main" onClick={() => goTo('home')}>
            Start a chat
          </button>
        </div>
      ) : (
        <ul>
          {chats.slice(0, most).map((chat) => (
            <li key={chat.id}>
              <Tilt as="button" className="chat-row" most={9} onClick={() => goTo(`chat-${chat.id}`)}>
                <Logo3 agent={chat.agent} />
                <span>
                  <b>{titleOf(chat.turns[0])}</b>
                  <small>
                    {chat.skill ? skillById(chat.skill)?.name : `General ${chat.agent.toLowerCase()}`},{' '}
                    {when(chat.at)}
                  </small>
                </span>
              </Tilt>
              <button
                className="round"
                aria-label={`Delete chat: ${titleOf(chat.turns[0])}`}
                onClick={() => say('Chat deleted.', { label: 'Undo', run: takeOut('chats', chat.id) })}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {chats.length > most && (
        <button className="big plain more" onClick={() => setMost(most + PAGE)}>
          Show older chats
        </button>
      )}
    </Part>
  )
}
