import { useEffect, useState } from 'react'

// A day as text, such as 2026-12-23, in the phone's own time zone.
export function dayText(date = new Date()) {
  const two = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

// Today, kept right even when the app stays open past midnight.
export function useToday() {
  const [today, setToday] = useState(dayText)
  useEffect(() => {
    const check = () => setToday(dayText())
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}
