import { useImperativeHandle, useLayoutEffect, useRef } from 'react'

const BY_ITSELF = CSS.supports('field-sizing', 'content')

// A box for typing that gets taller, upwards, each time a line is full. The styles say how tall it may get.
export function GrowBox({ ref, ...rest }) {
  const box = useRef(null)
  useImperativeHandle(ref, () => box.current)
  // Newer phones do this by themselves (field-sizing in base.css). This is for all the others.
  useLayoutEffect(() => {
    if (BY_ITSELF) return
    const el = box.current
    const { scrollTop } = el
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
    el.scrollTop = scrollTop
  }, [rest.value])
  return <textarea ref={box} rows={1} {...rest} />
}
