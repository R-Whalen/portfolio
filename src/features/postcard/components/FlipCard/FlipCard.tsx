'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlipContext } from './FlipContext'
import styles from './FlipCard.module.scss'

type FlipCardProps = {
  front: React.ReactNode
  back: React.ReactNode
}

const NUDGE_DELAY_MS = 3000
const NUDGE_VISIBLE_RATIO = 0.6
// Each frame closes this share of the gap to the pointer: slow enough to feel weighted, quick enough to follow.
const TILT_FOLLOW = 0.14
const TILT_SETTLED = 0.001
const INTERACTIVE = 'a, button, input, select, textarea, summary, label, [role="button"], [role="link"], [contenteditable]'
const FINE_HOVER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const clamp = (value: number) => Math.max(-1, Math.min(1, value))

type TiltState = { x: number; y: number; targetX: number; targetY: number; frame: number }

function stepTilt(state: TiltState) {
  state.x += (state.targetX - state.x) * TILT_FOLLOW
  state.y += (state.targetY - state.y) * TILT_FOLLOW
  const settled = Math.abs(state.targetX - state.x) < TILT_SETTLED && Math.abs(state.targetY - state.y) < TILT_SETTLED
  if (settled) {
    state.x = state.targetX
    state.y = state.targetY
  }
  return settled
}

export function FlipCard({ front, back }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false)
  const [nudging, setNudging] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const changed = useRef(false)
  const touched = useRef(false)
  const tilt = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, frame: 0 })

  const aimTilt = useCallback((x: number, y: number) => {
    const state = tilt.current
    state.targetX = x
    state.targetY = y
    if (state.frame) return
    const step = () => {
      const settled = stepTilt(state)
      cardRef.current?.style.setProperty('--tilt-x', state.x.toFixed(4))
      cardRef.current?.style.setProperty('--tilt-y', state.y.toFixed(4))
      state.frame = settled ? 0 : requestAnimationFrame(step)
    }
    state.frame = requestAnimationFrame(step)
  }, [])

  const tiltEnabled = () =>
    window.matchMedia(FINE_HOVER).matches && !window.matchMedia(REDUCED_MOTION).matches

  const markTouched = useCallback(() => {
    touched.current = true
    setNudging(false)
  }, [])

  const turnOver = useCallback(() => {
    changed.current = true
    markTouched()
    aimTilt(0, 0)
    setFlipped(true)
  }, [aimTilt, markTouched])
  const turnBack = useCallback(() => setFlipped(false), [])

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (flipped || event.pointerType === 'touch' || !tiltEnabled()) return
    const rect = event.currentTarget.getBoundingClientRect()
    aimTilt(
      clamp(((event.clientX - rect.left) / rect.width) * 2 - 1),
      clamp(((event.clientY - rect.top) / rect.height) * 2 - 1),
    )
  }

  const onPointerLeave = () => {
    if (tilt.current.frame || tilt.current.x !== 0 || tilt.current.y !== 0) aimTilt(0, 0)
  }

  // A click on the bare paper turns back, but not the tail of a text selection or a press on a control.
  const onBackClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest(INTERACTIVE)) return
    if (window.getSelection()?.toString()) return
    turnBack()
  }

  useEffect(() => {
    const state = tilt.current
    return () => cancelAnimationFrame(state.frame)
  }, [])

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
      if (event.key !== 'Escape') return
      // Escape elsewhere (closing the menu, say) belongs to that control, and turning back would pull focus away.
      const target = event.target as Node
      if (target === document.body || cardRef.current?.contains(target)) setFlipped(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [flipped])

  // One nudge per page load, for a visitor who has not engaged with the card.
  useEffect(() => {
    const card = cardRef.current
    if (!card || window.matchMedia(REDUCED_MOTION).matches) return
    let timer = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer)
        if (!entry.isIntersecting || touched.current) return
        timer = window.setTimeout(() => {
          if (touched.current) return
          touched.current = true
          setNudging(true)
        }, NUDGE_DELAY_MS)
      },
      { threshold: NUDGE_VISIBLE_RATIO },
    )
    observer.observe(card)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  const value = useMemo(() => ({ flipped, turnOver, turnBack, triggerRef }), [flipped, turnOver, turnBack])

  return (
    <FlipContext.Provider value={value}>
      <div
        className={styles.card}
        data-flipped={flipped}
        ref={cardRef}
        onPointerEnter={markTouched}
        onPointerDown={markTouched}
        onFocus={markTouched}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div className={styles.tilt}>
          <div className={styles.nudge} data-nudging={nudging} onAnimationEnd={() => setNudging(false)}>
            <div className={styles.flipper}>
              <div className={`${styles.face} ${styles.front}`} inert={flipped}>
                {front}
                <span className={styles.sheen} aria-hidden="true" />
              </div>
              <div className={`${styles.face} ${styles.back}`} inert={!flipped} onClick={onBackClick}>
                {back}
              </div>
            </div>
          </div>
        </div>
      </div>
    </FlipContext.Provider>
  )
}
