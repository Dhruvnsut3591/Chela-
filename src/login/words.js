// What Supabase says when a phone is really logged out. Any other answer keeps you logged in.
const REAL_NO = [
  'refresh_token_not_found',
  'refresh_token_already_used',
  'session_not_found',
  'session_expired',
  'user_not_found',
  'user_banned',
  'validation_failed',
]

export async function clearNo(answer) {
  if (![400, 401, 403].includes(answer.status)) return false
  const { error_code } = await answer.json().catch(() => ({}))
  return REAL_NO.includes(error_code)
}

const WORDS = {
  invalid_credentials: 'That email or password is not right. Please try again.',
  email_not_confirmed: 'This email is not confirmed yet in Supabase.',
  over_request_rate_limit: 'Too many tries. Please wait a few minutes.',
  over_email_send_rate_limit: 'Too many emails for now. Please try again in an hour.',
  same_password: 'That is your old password. Please choose a new one.',
  weak_password: 'That password is too easy. Please make it longer, with letters and numbers.',
  session_not_found: 'This link does not work any more. Please ask for a new one.',
}

export function problem(error, online = navigator.onLine) {
  if (WORDS[error.code]) return WORDS[error.code]
  if (error.status === 429) return WORDS.over_request_rate_limit
  if (!online) return 'You are offline. You need the internet to log in, only this once.'
  // No clear answer: no connection, a server that is busy, or a project that is paused.
  if (!error.status || error.status >= 500)
    return 'The login server does not answer. Try again in a minute. If it stays like this, open Supabase and check that the project is not paused.'
  return 'Something went wrong. Please try again.'
}
