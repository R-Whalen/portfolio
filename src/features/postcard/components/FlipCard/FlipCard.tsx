'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlipContext } from './FlipContext'
import styles from './FlipCard.module.scss'

type FlipCardProps = {
  front: React.ReactNode
  back: React.ReactNode
}

export function FlipCard({ front, back }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const changed = useRef(false)

  const turnOver = useCallback(() => {
    changed.current = true
    setFlipped(true)
  }, [])
  const turnBack = useCallback(() => setFlipped(false), [])

  useEffect(() => {
    if (!changed.current) return
    const target = flipped
      ? cardRef.current?.querySelector<HTMLElement>('[data-flip-focus]')
      : triggerRef.current
    target?.focus({ preventScroll: true })
  }, [flipped])

  useEffect(() => {
    if (!flipped) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFlipped(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [flipped])

  const value = useMemo(() => ({ flipped, turnOver, turnBack, triggerRef }), [flipped, turnOver, turnBack])

  return (
    <FlipContext.Provider value={value}>
      <div className={styles.card} data-flipped={flipped} ref={cardRef}>
        <div className={styles.flipper}>
          <div className={`${styles.face} ${styles.front}`} inert={flipped}>
            {front}
          </div>
          <div className={`${styles.face} ${styles.back}`} inert={!flipped}>
            {back}
          </div>
        </div>
      </div>
    </FlipContext.Provider>
  )
}
