// Calm mode: on when the phone asks for less motion, or when Calm is chosen in the app.
const phone = matchMedia('(prefers-reduced-motion: reduce)')
const listeners = new Set()
let chosen = false

function tell() {
  document.documentElement.classList.toggle('calm', calm.on)
  listeners.forEach((f) => f())
}

export const calm = {
  get on() {
    return phone.matches || chosen
  },
  get phoneAsks() {
    return phone.matches
  },
  choose(value) {
    chosen = value
    tell()
  },
  onChange(f) {
    listeners.add(f)
    return () => listeners.delete(f)
  },
}

phone.addEventListener('change', tell)
