import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { usedIds } from './add/items.js'
import { sweepFiles } from './data/files.js'
import { hasBroken } from './data/saving.js'
import { getState } from './data/store.js'
import { Door } from './login/Door.jsx'
import './styles/tokens.css'
import './styles/base.css'
import './styles/home.css'
import './styles/chat.css'
import './styles/roadmap.css'
import './styles/drafts.css'
import './styles/login.css'

// Ask the phone not to clear Chela's saved things when storage runs low.
navigator.storage?.persist?.().catch(() => {})

// Later, quietly: take out files of prompts you deleted.
setTimeout(() => hasBroken() || sweepFiles(usedIds(getState())).catch(() => {}), 9000)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Door />
  </StrictMode>,
)
