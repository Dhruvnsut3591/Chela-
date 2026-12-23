import { useRef } from 'react'
import { calm } from '../motion/calm.js'

// A piece that leans towards your finger in 3D, then goes flat again when you let go.
export function Tilt({ as: Tag = 'div', className = '', most = 14, children, ...rest }) {
  const box = useRef(null)
  function lean(e) {
    if (calm.on) return
    const r = box.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    box.current.style.setProperty('--ry', `${x * most}deg`)
    box.current.style.setProperty('--rx', `${-y * most}deg`)
  }
  function rest0() {
    box.current?.style.setProperty('--ry', '0deg')
    box.current?.style.setProperty('--rx', '0deg')
  }
  return (
    <Tag
      ref={box}
      className={`tilt ${className}`}
      onPointerDown={lean}
      onPointerMove={lean}
      onPointerUp={rest0}
      onPointerCancel={rest0}
      onPointerLeave={rest0}
      {...rest}
    >
      {children}
    </Tag>
  )
}
