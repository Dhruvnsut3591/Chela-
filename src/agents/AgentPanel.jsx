import { titleOf } from '../add/items.js'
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

  const name = `agent-${agent.toLowerCase()}`

  function start(text, items) {
    const id = openChat(agent)
    send(id, text, items)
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
            Carry on: {titleOf(last.turns[0])}
          </button>
        )}
        {examples.slice(0, last ? 1 : 2).map((text) => (
          <button key={text} onClick={() => start(text)}>
            {text}
          </button>
        ))}
      </div>
      <TypeBox name={name} hint={`Ask ${agent}`} onSend={start} />
    </div>
  )
}
