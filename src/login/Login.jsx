import { useEffect, useRef, useState } from 'react'
import { createScene } from '../home/scene.js'
import { Icon } from '../ui/Icon.jsx'

const nothing = () => {}
const quiet = { onAgent: nothing, onTool: nothing, onBack: nothing, onHint: nothing }

// The only screen you see before you log in: your email first, then your password.
// There is no "Create account", because only one person uses Chela.
// onLogin and onForgot give back what went wrong in simple words, or '' when all is fine.
export function Login({ onLogin, onForgot }) {
  const [step, setStep] = useState('email') // email, password or forgot
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [seen, setSeen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const robot = useRef(null)
  const field = useRef(null)
  const moved = useRef(false)

  useEffect(() => {
    const scene = createScene(robot.current, quiet)
    return () => scene.destroy()
  }, [])
  useEffect(() => {
    if (moved.current) field.current?.focus()
    moved.current = true
  }, [step])

  function go(next) {
    setNote('')
    setSent(false)
    setPassword('')
    setSeen(false)
    setStep(next)
  }

  async function send(e) {
    e.preventDefault()
    if (busy) return
    if (step === 'email') {
      if (/^\S+@\S+\.\S+$/.test(email.trim())) go('password')
      else setNote('Please type your whole email, like name@example.com.')
      return
    }
    if (step === 'password' && !password) return setNote('Please type your password.')
    setBusy(true)
    setNote('')
    const problem = await (step === 'forgot' ? onForgot(email.trim()) : onLogin(email.trim(), password))
    setBusy(false)
    setNote(problem)
    if (step === 'forgot') setSent(!problem)
  }

  // A real form on purpose: it lets the phone save the password, and fill it in next time.
  return (
    <section className="screen login">
      <div className="robot" ref={robot} aria-hidden="true" inert />
      <form onSubmit={send} noValidate>
        <div className="step" key={step}>
          <h1>{{ email: 'Log in', password: 'Welcome back', forgot: 'Reset your password' }[step]}</h1>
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
            <button type="button" className="account" onClick={() => go('email')}>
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
                value={email}
                readOnly
                autoComplete="username"
                tabIndex={-1}
                aria-hidden="true"
              />
              <Field
                ref={field}
                name="Password"
                type={seen ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                enterKeyHint="go"
                aria-invalid={Boolean(note)}
              />
              <label className="show">
                <input type="checkbox" checked={seen} onChange={(e) => setSeen(e.target.checked)} />
                Show password
              </label>
            </>
          )}
          {step === 'forgot' && (
            <p>
              {sent
                ? 'The link is on its way. Open it on this phone to choose a new password.'
                : 'I will send a link to this email. You can choose a new password there.'}
            </p>
          )}
          {note && (
            <p className="problem" role="alert">
              {note}
            </p>
          )}
        </div>
        <div className="next">
          {step === 'password' && (
            <button type="button" className="other" onClick={() => go('forgot')}>
              Forgot password?
            </button>
          )}
          {step === 'forgot' && !sent && (
            <button type="button" className="other" onClick={() => go('password')}>
              Back
            </button>
          )}
          {sent ? (
            <button type="button" className="big main" onClick={() => go('password')}>
              Back to log in
            </button>
          ) : (
            <button className="big main" disabled={busy}>
              {{ email: 'Next', password: busy ? 'Logging in...' : 'Log in', forgot: 'Send link' }[step]}
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

// A box with its name inside. The name moves up to the edge when you type.
const Field = ({ name, ...rest }) => (
  <label className="field">
    <input name={name.toLowerCase()} placeholder=" " autoCapitalize="none" spellCheck={false} {...rest} />
    <span>{name}</span>
  </label>
)
