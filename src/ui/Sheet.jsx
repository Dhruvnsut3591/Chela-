import { useEffect, useRef } from 'react'

// A panel that slides up from the bottom. The phone's back button and a tap outside both close it.
export function Sheet({ title, onClose, children }) {
  const box = useRef(null)
  useEffect(() => {
    const el = box.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={box}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === box.current && onClose()}
    >
      <div className="sheet">
        <h2 tabIndex={-1} autoFocus>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
