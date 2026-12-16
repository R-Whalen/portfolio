'use client'

import { useEffect } from 'react'

/**
 * Lights the site header once an element marked `[data-nav-sentinel]` has scrolled under it.
 * Renders nothing. Pages without a sentinel keep the header lit (see SiteHeader styles).
 */
export function NavLight({ headerId }: { headerId: string }) {
  useEffect(() => {
    const header = document.getElementById(headerId)
    const sentinel = document.querySelector('[data-nav-sentinel]')
    if (!header || !sentinel || !('IntersectionObserver' in window)) return

    const height = header.offsetHeight
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        const underNav = !entry.isIntersecting && entry.boundingClientRect.top < height
        header.dataset.lit = underNav ? 'true' : 'false'
      },
      { rootMargin: `-${height}px 0px 0px 0px` },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [headerId])

  return null
}
