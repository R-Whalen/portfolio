import { describe, it, expect } from 'vitest'
import { blockLocalStorage, mockMatchMedia } from '@/test/browser-mocks'
import { themeScript } from './theme-script'

// The script is shipped as an inline string, so the only honest test is to run that string.
const run = () => new Function(themeScript)()
const theme = () => document.documentElement.getAttribute('data-theme')

describe('themeScript', () => {
  it('applies a stored light choice even when the system prefers dark', () => {
    mockMatchMedia({ '(prefers-color-scheme: light)': false })
    localStorage.setItem('theme', 'light')
    run()
    expect(theme()).toBe('light')
  })

  it('applies a stored dark choice even when the system prefers light', () => {
    mockMatchMedia({ '(prefers-color-scheme: light)': true })
    localStorage.setItem('theme', 'dark')
    run()
    expect(theme()).toBe('dark')
  })

  it('follows a light system preference when nothing is stored', () => {
    mockMatchMedia({ '(prefers-color-scheme: light)': true })
    run()
    expect(theme()).toBe('light')
  })

  it('defaults to dark when nothing is stored and the system is not light', () => {
    mockMatchMedia({ '(prefers-color-scheme: light)': false })
    run()
    expect(theme()).toBe('dark')
  })

  it('ignores an invalid stored value and uses the system preference', () => {
    mockMatchMedia({ '(prefers-color-scheme: light)': true })
    localStorage.setItem('theme', 'sepia')
    run()
    expect(theme()).toBe('light')
  })

  it('falls back to dark when storage is blocked', () => {
    mockMatchMedia({ '(prefers-color-scheme: light)': true })
    blockLocalStorage()
    run()
    expect(theme()).toBe('dark')
  })
})
