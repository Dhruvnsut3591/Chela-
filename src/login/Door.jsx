import { App } from '../App.jsx'
import { useLook } from '../ui/useLook.js'
import { useLogin } from './auth.js'
import { Login } from './Login.jsx'
import { NewPassword } from './NewPassword.jsx'

// Decides what you see first: the app, or the login page.
export function Door() {
  const { inside, link } = useLogin()
  useLook()
  if (inside && !link) return <App />
  return <div className="app">{link ? <NewPassword /> : <Login />}</div>
}
