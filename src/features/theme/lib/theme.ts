export type Theme = 'light' | 'dark'

export const STORAGE_KEY = 'theme'

// Mirrors the inline script in ./theme-script.ts.
const THEME_COLORS: Record<Theme, string> = { dark: '#090b19', light: '#e6eeea' }

// While this class is on <html> (fallback path only), colour, fill, stroke and opacity glide.
// Scene art can rely on it, or on the View Transition crossfade, to animate a theme change.
const FADE_CLASS = 'theme-fade'
const FADE_MS = 600

export function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function storeTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Private mode or blocked storage: the choice just won't persist.
  }
}

export function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function getCurrentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
}

function paint(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

let fadeTimer: number | undefined

/** Applies a theme with a soft crossfade: View Transitions where available, class-based colour transitions otherwise. */
export function applyTheme(theme: Theme) {
  if (theme === getCurrentTheme()) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return paint(theme)

  if (typeof document.startViewTransition === 'function') {
    document.startViewTransition(() => paint(theme))
    return
  }

  const root = document.documentElement
  root.classList.add(FADE_CLASS)
  paint(theme)
  window.clearTimeout(fadeTimer)
  fadeTimer = window.setTimeout(() => root.classList.remove(FADE_CLASS), FADE_MS)
}
