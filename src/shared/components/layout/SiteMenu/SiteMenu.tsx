'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './SiteMenu.module.scss'

const PANEL_ID = 'site-menu-panel'
const WIDE_QUERY = '(min-width: 768px)'

export function SiteMenu({ children }: { children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const element = panel.current
    if (!element) return
    const onToggle = (event: Event) => setOpen((event as ToggleEvent).newState === 'open')
    element.addEventListener('beforetoggle', onToggle)

    // The inline links take over from md up, so an open panel must not outlive the breakpoint.
    const wide = window.matchMedia(WIDE_QUERY)
    const closeWhenWide = () => {
      if (wide.matches && element.matches(':popover-open')) element.hidePopover()
    }
    wide.addEventListener('change', closeWhenWide)

    return () => {
      element.removeEventListener('beforetoggle', onToggle)
      wide.removeEventListener('change', closeWhenWide)
    }
  }, [])

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.button}
        popoverTarget={PANEL_ID}
        aria-expanded={open}
        aria-label="Menu"
      >
        <span className={styles.icon} aria-hidden="true">
          <span className={styles.bar} />
          <span className={styles.bar} />
        </span>
      </button>
      <div
        ref={panel}
        id={PANEL_ID}
        popover="auto"
        className={styles.panel}
        // An open panel would cover whatever is tabbed to next.
        onBlur={(event) => {
          const next = event.relatedTarget
          if (next && next !== button.current && !event.currentTarget.contains(next)) panel.current?.hidePopover()
        }}
        onClick={(event) => {
          if ((event.target as Element).closest('a')) panel.current?.hidePopover()
        }}
      >
        <nav aria-label="Main (menu)" className={styles.links}>
          {children}
        </nav>
      </div>
    </>
  )
}
