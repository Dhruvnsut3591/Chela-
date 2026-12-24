import { useState } from 'react'
import { leaveLink, savePassword, useLogin } from './auth.js'
import { Page, Password, Problem } from './parts.jsx'

const SHORTEST = 12

// You came here from the "new password" email.
export function NewPassword() {
  const { link } = useLogin()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  async function send() {
    if (link.old) return leaveLink()
    if (busy) return
    if (password.length < SHORTEST) return setNote(`Please use ${SHORTEST} letters and numbers or more.`)
    setBusy(true)
    setNote('')
    const problem = await savePassword(password)
    setBusy(false)
    setNote(problem)
  }

  return (
    <Page onSend={send}>
      <div className="step">
        <h1>{link.old ? 'This link is too old' : 'New password'}</h1>
        {link.old ? (
          <p>Each link works only once, and not for long. Tap "Forgot password?" to get a new one.</p>
        ) : (
          <>
            <p>Use {SHORTEST} letters and numbers or more.</p>
            <Password
              name="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              enterKeyHint="done"
              aria-invalid={Boolean(note)}
            />
            <Problem>{note}</Problem>
          </>
        )}
      </div>
      <div className="next">
        {!link.old && (
          <button type="button" className="other" disabled={busy} onClick={leaveLink}>
            Not now
          </button>
        )}
        <button className="big main" disabled={busy}>
          {link.old ? 'Continue' : 'Save password'}
        </button>
      </div>
    </Page>
  )
}
