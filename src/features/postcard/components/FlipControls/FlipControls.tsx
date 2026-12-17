'use client'

import { useSyncExternalStore } from 'react'
import { useFlip } from '../FlipCard/FlipContext'
import styles from './FlipControls.module.scss'

const subscribe = () => () => {}

function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false)
}

export function TurnOverButton() {
  const { turnOver, triggerRef } = useFlip()
  const hydrated = useHydrated()
  if (!hydrated) return null

  return (
    <button
      ref={triggerRef}
      type="button"
      className={styles.cover}
      data-flip-trigger
      aria-label="Turn the postcard over"
      onClick={turnOver}
    />
  )
}

export function TurnBackButton() {
  const { turnBack } = useFlip()

  return (
    <button type="button" className={styles.turnBack} onClick={turnBack}>
      Turn back
    </button>
  )
}
