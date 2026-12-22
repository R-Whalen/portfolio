'use client'

import { useEffect, useState } from 'react'
import { chooseLitTime } from '../lib/lit-time'

export function useLitTime() {
  const [ms, setMs] = useState<number | null>(null)

  useEffect(() => {
    let lcp = 0
    let timer: number | undefined
    let observer: PerformanceObserver | undefined

    try {
      observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        if (entries.length) lcp = entries[entries.length - 1].startTime
      })
      observer.observe({ type: 'largest-contentful-paint', buffered: true })
    } catch {
    }

    const show = () => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      const value = chooseLitTime(lcp, nav)
      if (value) setMs(value)
    }
    const schedule = () => {
      timer = window.setTimeout(show, 600)
    }

    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('load', schedule)
      observer?.disconnect()
    }
  }, [])

  return ms
}
