'use client'

import { useSyncExternalStore } from 'react'
import { londonTimePhrase } from '../../lib/time-phrase'
import type { Weather } from '../../lib/weather'
import styles from './PostScript.module.scss'

const MINUTE = 60_000

// Ticks on the minute so the phrase changes as the clock does, not up to a minute late.
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>
  const schedule = () => {
    timer = setTimeout(() => {
      onChange()
      schedule()
    }, MINUTE - (Date.now() % MINUTE))
  }
  schedule()
  return () => clearTimeout(timer)
}

// The time is read in the browser, so the server snapshot is empty and nothing renders until hydration.
export function PostScript({ weather }: { weather: Weather | null }) {
  const time = useSyncExternalStore(subscribe, () => londonTimePhrase(), () => '')

  if (!time) return null

  return (
    <p className={styles.postScript}>
      P.S. It’s {time} here{weather ? `, ${weather.temperature}°C and ${weather.condition}` : ''}.
    </p>
  )
}
