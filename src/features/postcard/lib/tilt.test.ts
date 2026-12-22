import { describe, expect, it } from 'vitest'
import { clamp, pointerToTilt, stepTilt, type TiltState } from './tilt'

const box = { left: 100, top: 50, width: 400, height: 200 }
const state = (partial: Partial<TiltState>): TiltState => ({ x: 0, y: 0, targetX: 0, targetY: 0, frame: 0, ...partial })

describe('clamp', () => {
  it('keeps values within -1 to 1', () => {
    expect(clamp(-3)).toBe(-1)
    expect(clamp(3)).toBe(1)
    expect(clamp(0.25)).toBe(0.25)
  })
})

describe('pointerToTilt', () => {
  it('is zero at the centre of the card', () => {
    expect(pointerToTilt(300, 150, box)).toEqual({ x: 0, y: 0 })
  })

  it('reaches -1 at the top left and 1 at the bottom right', () => {
    expect(pointerToTilt(100, 50, box)).toEqual({ x: -1, y: -1 })
    expect(pointerToTilt(500, 250, box)).toEqual({ x: 1, y: 1 })
  })

  it('scales each axis by its own dimension', () => {
    expect(pointerToTilt(400, 100, box)).toEqual({ x: 0.5, y: -0.5 })
  })

  it('clamps a pointer outside the card', () => {
    expect(pointerToTilt(-1000, 9999, box)).toEqual({ x: -1, y: 1 })
  })
})

describe('stepTilt', () => {
  it('moves part of the way to the target and reports it has not settled', () => {
    const tilt = state({ targetX: 1, targetY: -1 })
    expect(stepTilt(tilt)).toBe(false)
    expect(tilt.x).toBeCloseTo(0.14)
    expect(tilt.y).toBeCloseTo(-0.14)
  })

  it('snaps to the target and settles once within a thousandth', () => {
    const tilt = state({ x: 0.9995, y: -0.9995, targetX: 1, targetY: -1 })
    expect(stepTilt(tilt)).toBe(true)
    expect(tilt.x).toBe(1)
    expect(tilt.y).toBe(-1)
  })

  it('converges on the target within a bounded number of frames', () => {
    const tilt = state({ targetX: 1 })
    let frames = 0
    while (!stepTilt(tilt) && frames < 200) frames++
    expect(frames).toBeLessThan(200)
    expect(tilt.x).toBe(1)
  })

  it('stays unsettled while only one axis has arrived', () => {
    const tilt = state({ x: 1, targetX: 1, targetY: 1 })
    expect(stepTilt(tilt)).toBe(false)
  })
})
