import { useEffect, useRef, useState } from 'react'
import { createScene } from '../home/scene.js'

const nothing = () => {}
const quiet = { onAgent: nothing, onTool: nothing, onBack: nothing, onHint: nothing }

// The page around every login step, with the robot of Home.
// A real form on purpose: it lets the phone save the password, and fill it in next time.
export function Page({ onSend, children }) {
  const robot = useRef(null)
  useEffect(() => {
    const scene = createScene(robot.current, quiet)
    return () => scene.destroy()
  }, [])
  return (
    <section className="screen login">
      <div className="robot" ref={robot} aria-hidden="true" inert />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          onSend()
        }}
      >
        {children}
      </form>
    </section>
  )
}

// A box with its name inside. The name moves up to the edge when you type.
export const Field = ({ name, ...rest }) => (
  <label className="field">
    <input name={name.toLowerCase()} placeholder=" " autoCapitalize="none" spellCheck={false} {...rest} />
    <span>{name}</span>
  </label>
)

export function Password({ name = 'Password', ...rest }) {
  const [seen, setSeen] = useState(false)
  return (
    <>
      <Field name={name} type={seen ? 'text' : 'password'} {...rest} />
      <label className="show">
        <input type="checkbox" checked={seen} onChange={(e) => setSeen(e.target.checked)} />
        Show password
      </label>
    </>
  )
}

export const Problem = ({ children }) =>
  children && (
    <p className="problem" role="alert">
      {children}
    </p>
  )
