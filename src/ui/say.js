// Short notes at the bottom of the screen. Kept apart from React so any file can use it.
let show = () => {}
export const onSay = (f) => {
  show = f
  return () => (show = () => {})
}
export const say = (text, action) => show({ text, action, key: Date.now() })
