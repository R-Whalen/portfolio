'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { applyTheme, getCurrentTheme, getSystemTheme, readStoredTheme, storeTheme, type Theme } from '../../lib/theme'
import styles from './ThemeToggle.module.scss'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

export function ThemeToggle() {
  // The server (and first hydration pass) assumes dark; the inline script has already set the real value.
  const theme = useSyncExternalStore<Theme>(subscribe, getCurrentTheme, () => 'dark')

  // With no stored choice, follow live system changes.
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => {
      if (readStoredTheme() === null) applyTheme(getSystemTheme())
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={`Switch to ${next} theme`}
      onClick={() => {
        storeTheme(next)
        applyTheme(next)
      }}
    >
      {/* Both icons are always rendered; CSS shows the one for the action ahead, keyed off data-theme. */}
      <svg className={styles.sun} width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r="3.5" />
        <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" />
      </svg>
      <svg className={styles.moon} width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M16.5 11.8A6.8 6.8 0 0 1 8.2 3.5a6.8 6.8 0 1 0 8.3 8.3Z" />
      </svg>
    </button>
  )
}
