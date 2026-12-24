import { describe, expect, it } from 'vitest'
import { RATING_LABEL, formatBytes, formatMilliseconds, formatSeconds, formatShift } from './telemetry-format'

describe('telemetry formatting', () => {
  it('shows milliseconds as seconds to two places', () => {
    expect(formatSeconds(1234)).toBe('1.23')
    expect(formatSeconds(0)).toBe('0.00')
  })

  it('rounds milliseconds to whole numbers', () => {
    expect(formatMilliseconds(123.4)).toBe('123')
    expect(formatMilliseconds(123.5)).toBe('124')
  })

  it('shows layout shift to three places', () => {
    expect(formatShift(0.0123)).toBe('0.012')
    expect(formatShift(0)).toBe('0.000')
  })

  describe('formatBytes', () => {
    it('uses kB with one place below a megabyte', () => {
      expect(formatBytes(0)).toBe('0.0 kB')
      expect(formatBytes(1536)).toBe('1.5 kB')
      expect(formatBytes(1024 * 1024 - 1)).toBe('1024.0 kB')
    })

    it('switches to MB with two places from exactly a megabyte', () => {
      expect(formatBytes(1024 * 1024)).toBe('1.00 MB')
      expect(formatBytes(2.5 * 1024 * 1024)).toBe('2.50 MB')
    })
  })

  it('words each rating for people, not for the metric', () => {
    expect(RATING_LABEL).toEqual({ good: 'Good', 'needs-improvement': 'Needs work', poor: 'Poor' })
  })
})
