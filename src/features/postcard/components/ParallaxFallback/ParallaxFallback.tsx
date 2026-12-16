'use client'

import { useEffect } from 'react'

export function ParallaxFallback() {
  useEffect(() => {
    const scene = document.querySelector<HTMLElement>('[data-scene]')
    const native = CSS.supports('animation-timeline: scroll()')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!scene || native || reduced) return

    let stop: (() => void) | undefined
    let cancelled = false
    import('../../lib/parallax').then(({ startParallaxFallback }) => {
      if (!cancelled) stop = startParallaxFallback(scene)
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [])

  return null
}
