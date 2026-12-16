'use client'

import { createContext, useContext, type RefObject } from 'react'

export type FlipState = {
  flipped: boolean
  turnOver: () => void
  turnBack: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
}

export const FlipContext = createContext<FlipState | null>(null)

export function useFlip() {
  const value = useContext(FlipContext)
  if (!value) throw new Error('useFlip must be used inside <FlipCard>')
  return value
}
