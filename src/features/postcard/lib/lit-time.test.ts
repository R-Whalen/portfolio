import { describe, expect, it } from 'vitest'
import { chooseLitTime } from './lit-time'

describe('chooseLitTime', () => {
  const navigation = { loadEventEnd: 900, domContentLoadedEventEnd: 600 }

  it('prefers the largest contentful paint when the browser reported one', () => {
    expect(chooseLitTime(1200, navigation)).toBe(1200)
  })

  it('falls back to the load event when there is no paint entry', () => {
    expect(chooseLitTime(0, navigation)).toBe(900)
  })

  it('falls back to DOMContentLoaded when the load event has not finished', () => {
    expect(chooseLitTime(0, { loadEventEnd: 0, domContentLoadedEventEnd: 600 })).toBe(600)
  })

  it('reports nothing when there is no paint and no navigation entry', () => {
    expect(chooseLitTime(0, undefined)).toBe(0)
  })
})
