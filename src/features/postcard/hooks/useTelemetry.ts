'use client'

import { useEffect, useState } from 'react'
import { measurePageWeight, type PageWeight } from '../lib/page-weight'

export type Rating = 'good' | 'needs-improvement' | 'poor'
export type Reading = { value: number; rating: Rating }
export type VitalName = 'lcp' | 'fcp' | 'ttfb' | 'cls' | 'inp'

export type Telemetry = {
  vitals: Partial<Record<VitalName, Reading>>
  weight: PageWeight | null
  connection: string | null
}

const WEIGHT_DEBOUNCE_MS = 400

type NetworkInformation = { effectiveType?: string }

export function useTelemetry(): Telemetry {
  const [vitals, setVitals] = useState<Telemetry['vitals']>({})
  const [weight, setWeight] = useState<PageWeight | null>(null)
  const [connection, setConnection] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    let timer = 0
    let observer: PerformanceObserver | undefined

    const refreshWeight = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        setWeight(measurePageWeight())
        setConnection((navigator as Navigator & { connection?: NetworkInformation }).connection?.effectiveType ?? null)
      }, WEIGHT_DEBOUNCE_MS)
    }

    // A separate chunk, requested after hydration, so the library never sits in the first-load bundle.
    import('web-vitals').then(({ onLCP, onFCP, onTTFB, onCLS, onINP }) => {
      if (cancelled) return
      const record = (name: VitalName) => (metric: { value: number; rating: Rating }) =>
        setVitals((current) => ({ ...current, [name]: { value: metric.value, rating: metric.rating } }))
      const options = { reportAllChanges: true }
      onLCP(record('lcp'), options)
      onFCP(record('fcp'))
      onTTFB(record('ttfb'))
      onCLS(record('cls'), options)
      onINP(record('inp'), options)
    })

    try {
      observer = new PerformanceObserver(refreshWeight)
      observer.observe({ type: 'resource', buffered: true })
    } catch {
    }
    refreshWeight()

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      observer?.disconnect()
    }
  }, [])

  return { vitals, weight, connection }
}
