import { useSyncExternalStore } from 'react'
import { KEY, PLACE } from './keys.js'
import { clearNo, problem } from './words.js'

// Who may come in. Login only stands in front of the saved things: nothing here reads, changes or
// deletes them. A phone that logged in once stays logged in, also without internet.
const SAVED = 'chela.login'

// The private preview page cannot talk to Supabase, so it has no login.
export const NO_LOGIN = __NO_LOGIN__

const hasLogin = () => {
  try {
    return localStorage.getItem(SAVED) !== null
  } catch {
    return false
  }
}

// inside: may see the app. link: you came from the "new password" email. It holds what the email gave us.
let state = { inside: NO_LOGIN || hasLogin(), link: null }
const listeners = new Set()
const set = (change) => {
  if (Object.keys(change).every((k) => state[k] === change[k])) return
  state = { ...state, ...change }
  listeners.forEach((f) => f())
}
export const useLogin = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => state,
  )

// Only a clear "no" from Supabase logs you out. A paused project, a busy server or a bad connection
// does not: those count as "no internet", and Chela stays open.
async function ask(address, options) {
  const answer = await fetch(address, options)
  if (answer.ok) return answer
  const staying = String(address).includes('grant_type=refresh_token')
  if (answer.status >= 500 || (staying && !(await clearNo(answer.clone()))))
    throw new TypeError('The login server did not answer')
  return answer
}

// Supabase's own helper. It is loaded after the app has opened, so it never makes Chela slower to open.
let client = null
const getClient = () =>
  (client ||= import('@supabase/auth-js').then(
    ({ AuthClient }) => {
      const made = new AuthClient({
        url: `${PLACE}/auth/v1`,
        headers: { apikey: KEY },
        storageKey: SAVED,
        detectSessionInUrl: false, // the email link is read below
        fetch: ask,
      })
      made.onAuthStateChange((event) => {
        if (event === 'SIGNED_IN') set({ inside: true })
        if (event === 'SIGNED_OUT') set({ inside: false })
      })
      return made
    },
    (error) => {
      client = null // try again next time
      throw error
    },
  ))

// Does one thing with Supabase. Gives back what went wrong in simple words, or '' when all is fine.
async function attempt(work) {
  try {
    const { error } = await work(await getClient())
    return error ? problem(error) : ''
  } catch (error) {
    return problem(error)
  }
}

export const logIn = (email, password) => attempt((c) => c.signInWithPassword({ email, password }))

export const sendLink = (email) =>
  attempt((c) => c.resetPasswordForEmail(email, { redirectTo: `${location.origin}/` }))

export async function savePassword(password) {
  const wrong = await attempt(async (c) => {
    const { tokens } = state.link
    if (tokens) {
      const answer = await c.setSession(tokens)
      if (answer.error) return answer
      set({ link: {} }) // the link works only once
    }
    return c.updateUser({ password })
  })
  if (!wrong) set({ link: null })
  return wrong
}
export const leaveLink = () => set({ link: null })

// Your pass for the online copy, made fresh when it is too old. null: no login, or no internet.
export async function getPass(fresh = false) {
  if (NO_LOGIN || !hasLogin()) return null
  const c = await getClient()
  const { data } = await (fresh ? c.refreshSession() : c.getSession())
  return data.session && { token: data.session.access_token, owner: data.session.user.id }
}

export async function logOut() {
  const tell = getClient().then((c) => c.signOut({ scope: 'local' }))
  await Promise.race([tell.catch(() => {}), new Promise((done) => setTimeout(done, 4000))])
  localStorage.removeItem(SAVED)
  set({ inside: false })
}

// The email link ends with #access_token=... or, when it is too old, #error=...
function readLink() {
  const words = new URLSearchParams(location.hash.slice(1))
  const [access_token, refresh_token] = [words.get('access_token'), words.get('refresh_token')]
  const old = words.has('error_code') || words.has('error')
  if (!old && !(access_token && refresh_token)) return
  history.replaceState(null, '', location.pathname) // keep it out of the address bar and the history
  set({ link: old ? { old } : { tokens: { access_token, refresh_token } } })
}

if (!NO_LOGIN) {
  readLink()
  addEventListener('hashchange', readLink)
  // You logged in or out in another tab.
  addEventListener('storage', (e) => e.key === SAVED && set({ inside: hasLogin() }))
  // Quietly keep the login fresh, a moment after the app has opened.
  if (state.inside) setTimeout(() => getClient().catch(() => {}), 3000)
}
