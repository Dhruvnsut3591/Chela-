import { useEffect, useRef, useState } from 'react'
import { Icon } from '../ui/Icon.jsx'
import { logIn, sendLink } from './auth.js'
import { Field, Page, Password, Problem } from './parts.jsx'

const TITLES = { email: 'Log in', password: 'Welcome back', forgot: 'Reset your password' }

// The only screen you see before you log in: your email first, then your password.
// There is no "Create account", because only one person uses Chela.
export function Login() {
  const [step, setStep] = useState('email') // email, password or forgot
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const field = useRef(null)
  const moved = useRef(false)

  useEffect(() => {
    if (moved.current) field.current?.focus()
    moved.current = true
  }, [step])

  function go(next) {
    setNote('')
    setSent(false)
    setPassword('')
    setStep(next)
  }

  async function send() {
    if (busy) return
    if (step === 'email') {
      if (/^\S+@\S+\.\S+$/.test(email.trim())) go('password')
      else setNote('Please type your whole email, like name@example.com.')
      return
    }
    if (step === 'password' && !password) return setNote('Please type your password.')
    setBusy(true)
    setNote('')
    const problem = await (step === 'forgot' ? sendLink(email.trim()) : logIn(email.trim(), password))
    setBusy(false)
    setNote(problem)
    if (step === 'forgot') setSent(!problem)
  }

  return (
    <Page onSend={send}>
      <div className="step" key={step}>
        <h1>{TITLES[step]}</h1>
        {step === 'email' ? (
          <>
            <p>to continue to Chela</p>
            <Field
              ref={field}
              name="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              enterKeyHint="next"
              aria-invalid={Boolean(note)}
            />
          </>
        ) : (
          <button type="button" className="account" disabled={busy} onClick={() => go('email')}>
            <Icon name="person" size={20} />
            <span>{email.trim()}</span>
            <Icon name="edit" size={18} />
            <span className="unseen">Change email</span>
          </button>
        )}
        {step === 'password' && (
          <>
            {/* Not shown, but it tells the phone which email this password belongs to. */}
            <input
              className="unseen"
              type="email"
              value={email.trim()}
              readOnly
              autoComplete="username"
              tabIndex={-1}
              aria-hidden="true"
            />
            <Password
              ref={field}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              enterKeyHint="go"
              aria-invalid={Boolean(note)}
            />
          </>
        )}
        {step === 'forgot' && (
          <p>
            {sent
              ? 'If this email is right, a link is on its way. Open it to choose a new password.'
              : 'I will send a link to this email. You can choose a new password there.'}
          </p>
        )}
        <Problem>{note}</Problem>
      </div>
      <div className="next">
        {step === 'password' && (
          <button type="button" className="other" disabled={busy} onClick={() => go('forgot')}>
            Forgot password?
          </button>
        )}
        {step === 'forgot' && !sent && (
          <button type="button" className="other" disabled={busy} onClick={() => go('password')}>
            Back
          </button>
        )}
        {sent ? (
          <button type="button" className="big main" onClick={() => go('password')}>
            Back to log in
          </button>
        ) : (
          <button className="big main" disabled={busy}>
            {{ email: 'Next', password: 'Log in', forgot: 'Send link' }[step]}
          </button>
        )}
      </div>
    </Page>
  )
}
