import { Icon } from './Icon.jsx'
import { goTo, useRoute } from './route.js'

const MENU = [
  ['home', 'Home'],
  ['roadmap', 'Roadmap'],
  ['drafts', 'Drafts'],
]

export function Nav() {
  const { name } = useRoute()
  return (
    <nav>
      {MENU.map(([id, text]) => (
        <button key={id} aria-current={id === name ? 'page' : undefined} onClick={() => goTo(id)}>
          <Icon name={id} />
          {text}
        </button>
      ))}
    </nav>
  )
}
