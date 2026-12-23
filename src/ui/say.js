// Short notes at the bottom of the screen. Kept apart from React so any file can use it.
// A hint sits at the top, and goes away when you open another screen.
let show = () => {}
export const onSay = (f) => {
  show = f
  return () => (show = () => {})
}
export const hint = (text) => show({ text, hint: true, key: Date.now() })
export const say = (text, action) => show({ text, action, key: Date.now() })
