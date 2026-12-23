import { GENERAL } from '../ai/samples.js'
import { openChat, send } from '../chat/send.js'
import { TypeBox } from '../chat/TypeBox.jsx'
import { useStore } from '../data/store.js'
import { goTo } from '../ui/route.js'

const newest = (chats) => chats.reduce((a, b) => (!a || b.at > a.at ? b : a), null)

// The general chat box under an agent's options. No special skill: for that, tap an option.
export function AgentPanel({ agent }) {
  const last = useStore((s) => newest(s.chats.filter((c) => c.agent === agent && !c.skill && c.turns.length)))
  const { title, examples } = GENERAL[agent]

  function start(text) {
    const id = openChat(agent)
    send(id, text)
    goTo(`chat-${id}`)
  }

  return (
    <div className="agent-panel">
      <div className="about">
        <h2>{title}</h2>
        <p>Ask me anything here, or tap an option above to use its skill.</p>
      </div>
      <div className="examples">
        {last && (
          <button className="last" onClick={() => goTo(`chat-${last.id}`)}>
            Carry on: {last.turns[0].ask}
          </button>
        )}
        {examples.slice(0, last ? 1 : 2).map((text) => (
          <button key={text} onClick={() => start(text)}>
            {text}
          </button>
        ))}
      </div>
      <TypeBox name={`agent-${agent.toLowerCase()}`} hint={`Ask ${agent}`} onSend={start} />
    </div>
  )
}
