import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { blockLocalStorage, mockMatchMedia, mockViewTransition } from '@/test/browser-mocks'
import { applyTheme, getCurrentTheme, getSystemTheme, readStoredTheme, storeTheme } from './theme'

const root = document.documentElement

describe('stored theme', () => {
  it('reads back what was stored', () => {
    storeTheme('light')
    expect(localStorage.getItem('theme')).toBe('light')
    expect(readStoredTheme()).toBe('light')
  })

  it('returns null when nothing or something invalid is stored', () => {
    expect(readStoredTheme()).toBeNull()
    localStorage.setItem('theme', 'purple')
    expect(readStoredTheme()).toBeNull()
  })

  it('survives blocked storage', () => {
    blockLocalStorage()
    expect(() => storeTheme('dark')).not.toThrow()
    expect(readStoredTheme()).toBeNull()
  })
})

describe('getSystemTheme', () => {
  it('reflects prefers-color-scheme', () => {
    const media = mockMatchMedia({ '(prefers-color-scheme: light)': true })
    expect(getSystemTheme()).toBe('light')
    media.query('(prefers-color-scheme: light)').set(false)
    expect(getSystemTheme()).toBe('dark')
  })
})

describe('getCurrentTheme', () => {
  it('reads data-theme and treats anything but light as dark', () => {
    expect(getCurrentTheme()).toBe('dark')
    root.setAttribute('data-theme', 'light')
    expect(getCurrentTheme()).toBe('light')
    root.setAttribute('data-theme', 'nonsense')
    expect(getCurrentTheme()).toBe('dark')
  })
})

describe('applyTheme', () => {
  let media: ReturnType<typeof mockMatchMedia>

  beforeEach(() => {
    media = mockMatchMedia()
    root.setAttribute('data-theme', 'dark')
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
  })

  afterEach(() => {
    vi.useRealTimers()
    delete (document as { startViewTransition?: unknown }).startViewTransition
  })

  it('does nothing when the theme is already applied', () => {
    const transition = mockViewTransition()
    applyTheme('dark')
    expect(transition.startViewTransition).not.toHaveBeenCalled()
    expect(root.classList.contains('theme-fade')).toBe(false)
  })

  it('switches immediately and updates the browser chrome colour under reduced motion', () => {
    media.query('(prefers-reduced-motion: reduce)').set(true)
    const transition = mockViewTransition()
    applyTheme('light')
    expect(root.getAttribute('data-theme')).toBe('light')
    expect(transition.startViewTransition).not.toHaveBeenCalled()
    expect(root.classList.contains('theme-fade')).toBe(false)
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#f3f7f2')
  })

  it('never uses a view transition, even when the browser has them, and paints synchronously', () => {
    const transition = mockViewTransition()
    applyTheme('light')
    expect(transition.startViewTransition).not.toHaveBeenCalled()
    expect(root.getAttribute('data-theme')).toBe('light')
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#f3f7f2')
    expect(root.classList.contains('theme-fade')).toBe(true)
  })

  it('fades with a timed class on <html>, removed 1050ms after the change', () => {
    vi.useFakeTimers()
    applyTheme('light')
    expect(root.getAttribute('data-theme')).toBe('light')
    expect(root.classList.contains('theme-fade')).toBe(true)
    vi.advanceTimersByTime(1049)
    expect(root.classList.contains('theme-fade')).toBe(true)
    vi.advanceTimersByTime(1)
    expect(root.classList.contains('theme-fade')).toBe(false)
  })

  it('restarts the fade when the theme changes again before it has finished', () => {
    vi.useFakeTimers()
    applyTheme('light')
    vi.advanceTimersByTime(300)
    applyTheme('dark')
    expect(root.getAttribute('data-theme')).toBe('dark')
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#141527')
    vi.advanceTimersByTime(1049)
    expect(root.classList.contains('theme-fade')).toBe(true)

    vi.advanceTimersByTime(1)
    expect(root.classList.contains('theme-fade')).toBe(false)
  })
})
