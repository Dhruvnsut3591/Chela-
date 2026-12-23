// Where Chela keeps things. Today: this phone only. In Stage 3, Supabase can be added here,
// and no other file has to change.
const KEY = 'chela.v1'

export function load() {
  let text = null
  try {
    text = localStorage.getItem(KEY)
    const saved = text && JSON.parse(text)
    return saved && typeof saved === 'object' ? saved : {}
  } catch {
    // The saved text is damaged: keep a copy, then start fresh.
    try {
      if (text) localStorage.setItem(KEY + '.broken', text)
    } catch {}
    return {}
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

// Some saved words were damaged once, and their copy may still need its files.
export function hasBroken() {
  try {
    return localStorage.getItem(KEY + '.broken') !== null
  } catch {
    return true
  }
}

// Another open tab saved something newer.
export const onOutsideChange = (f) => addEventListener('storage', (e) => e.key === KEY && f())
