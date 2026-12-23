import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.jsx'
import './styles/tokens.css'
import './styles/base.css'
import './styles/home.css'
import './styles/chat.css'
import './styles/roadmap.css'
import './styles/drafts.css'

// Ask the phone not to clear Chela's saved things when storage runs low.
navigator.storage?.persist?.().catch(() => {})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
