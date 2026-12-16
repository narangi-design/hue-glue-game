import { useState, useEffect } from 'react'

const STORAGE_KEY = 'darkTheme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

// The theme follows the system until the user picks one with the toggle; only that choice is saved.
// index.html applies a saved choice before React loads, to avoid a flash of the wrong theme.
export default function useTheme() {
  const [userChoice, setUserChoice] = useState<boolean | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === null ? null : saved === 'true'
  })
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(DARK_QUERY).matches)

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY)
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const darkTheme = userChoice ?? systemDark

  useEffect(() => {
    document.documentElement.classList.remove('dark', 'light')
    document.documentElement.classList.add(darkTheme ? 'dark' : 'light')

    // Browser UI color (mobile address bar) follows the chosen theme, not only the system one
    const background = getComputedStyle(document.documentElement).getPropertyValue('--color-background').trim()
    if (background) {
      document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.setAttribute('content', background))
    }
  }, [darkTheme])

  const setDarkTheme = (dark: boolean) => {
    localStorage.setItem(STORAGE_KEY, String(dark))
    setUserChoice(dark)
  }

  return { darkTheme, setDarkTheme }
}
