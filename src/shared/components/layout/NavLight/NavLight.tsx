'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { syncThemeColor } from '@/shared/lib/theme-color'

export function NavLight({ headerId }: { headerId: string }) {
  // The header outlives a client-side navigation, so each page's sentinel has to be found afresh.
  const pathname = usePathname()

  useEffect(() => {
    const header = document.getElementById(headerId)
    const sentinel = document.querySelector('[data-nav-sentinel]')
    if (!header || !sentinel || !('IntersectionObserver' in window)) {
      syncThemeColor()
      return
    }

    const height = header.offsetHeight
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        const underNav = !entry.isIntersecting && entry.boundingClientRect.top < height
        header.dataset.lit = underNav ? 'true' : 'false'
        syncThemeColor()
      },
      { rootMargin: `-${height}px 0px 0px 0px` },
    )
    observer.observe(sentinel)
    return () => {
      observer.disconnect()
      delete header.dataset.lit
    }
  }, [headerId, pathname])

  return null
}
