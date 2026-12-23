import { useEffect, useRef } from 'react'

// A panel that slides up from the bottom. The phone's back button and a tap outside both close it.
// clear: what is behind stays visible. onReady gets the panel itself once it is open.
// untitled: the panel shows its own title.
export function Sheet({ title, onClose, onReady, clear, untitled, children }) {
  const box = useRef(null)
  const outside = useRef(false) // the finger also went down outside, so it did not just slide out
  useEffect(() => {
    const el = box.current
    el.showModal()
    onReady?.(el)
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={box}
      className={clear ? 'clear' : undefined}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onPointerDown={(e) => (outside.current = e.target === box.current)}
      onClick={(e) => e.target === box.current && outside.current && onClose()}
    >
      <div className="sheet">
        {!untitled && (
          <h2 tabIndex={-1} autoFocus>
            {title}
          </h2>
        )}
        {children}
      </div>
    </dialog>
  )
}
