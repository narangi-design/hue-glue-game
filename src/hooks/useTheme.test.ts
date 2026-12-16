import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useTheme from './useTheme'

type Listener = (event: MediaQueryListEvent) => void

let systemDark = false
let listeners: Listener[] = []

function setSystemDark(dark: boolean) {
  systemDark = dark
  listeners.forEach(listener => listener({ matches: dark } as MediaQueryListEvent))
}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  systemDark = false
  listeners = []
  window.matchMedia = ((query: string) => ({
    get matches() { return systemDark },
    media: query,
    addEventListener: (_: string, listener: Listener) => { listeners.push(listener) },
    removeEventListener: (_: string, listener: Listener) => { listeners = listeners.filter(l => l !== listener) },
  })) as unknown as typeof window.matchMedia
})

describe('useTheme', () => {
  it('follows the system theme and saves nothing until the user chooses', () => {
    systemDark = true
    const { result } = renderHook(() => useTheme())
    expect(result.current.darkTheme).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('darkTheme')).toBeNull()
  })

  it('reacts to system theme changes while there is no user choice', () => {
    const { result } = renderHook(() => useTheme())
    expect(result.current.darkTheme).toBe(false)
    act(() => setSystemDark(true))
    expect(result.current.darkTheme).toBe(true)
  })

  it('saves the user choice and then ignores system changes', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setDarkTheme(true))
    expect(localStorage.getItem('darkTheme')).toBe('true')

    act(() => setSystemDark(false))
    expect(result.current.darkTheme).toBe(true)
  })

  it('uses a saved choice over the system theme', () => {
    localStorage.setItem('darkTheme', 'false')
    systemDark = true
    const { result } = renderHook(() => useTheme())
    expect(result.current.darkTheme).toBe(false)
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })
})
