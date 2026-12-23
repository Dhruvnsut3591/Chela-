import { Icon } from './Icon.jsx'
import { goTo, useScreen } from './route.js'

const MENU = [
  ['home', 'Home'],
  ['roadmap', 'Roadmap'],
  ['skills', 'Skills'],
]

export function Nav() {
  const screen = useScreen()
  return (
    <nav>
      {MENU.map(([id, text]) => (
        <button key={id} aria-current={id === screen ? 'page' : undefined} onClick={() => goTo(id)}>
          <Icon name={id} />
          {text}
        </button>
      ))}
    </nav>
  )
}
