import { syncThemeColor } from '@/shared/lib/theme-color'

export type Theme = 'light' | 'dark'

export const STORAGE_KEY = 'theme'

// While this class is on <html>, the --color-* tokens transition (base/_utilities.scss). The postcard scene
// animates itself (--scene-dusk in Scene.module.scss).
const FADE_CLASS = 'theme-fade'
const FADE_MS = 1050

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
  syncThemeColor()
}

let fadeTimer: number | undefined

// A stalled browser can reach this timer with the last painted colours still mid-fade. Removing the class then would
// hand the rest of the change to each element's own hover and header transitions, which trail the page. So the token
// fade is finished, and applied by the forced layout, while the class still holds those transitions at 0s.
function endFade() {
  const root = document.documentElement
  root.getAnimations?.().forEach((animation) => animation.finish())
  void root.offsetHeight
  root.classList.remove(FADE_CLASS)
}

export function applyTheme(theme: Theme) {
  if (theme === getCurrentTheme()) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return paint(theme)

  const root = document.documentElement
  root.classList.add(FADE_CLASS)
  paint(theme)
  window.clearTimeout(fadeTimer)
  fadeTimer = window.setTimeout(endFade, FADE_MS)
}
