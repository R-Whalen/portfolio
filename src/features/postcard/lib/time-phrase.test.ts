import { describe, it, expect } from 'vitest'
import { londonHourAndMinute, londonTimePhrase, msUntilNextMinute, timePhrase } from './time-phrase'

describe('timePhrase', () => {
  it.each([
    [9, 0, 'just gone nine in the morning'],
    [9, 4, 'just gone nine in the morning'],
    [0, 3, 'just gone midnight'],
    [12, 2, 'just gone midday'],
    [1, 0, 'just gone one in the morning'],
  ])('says "just gone" for %i:%i', (hour, minute, expected) => {
    expect(timePhrase(hour, minute)).toBe(expected)
  })

  it.each([
    [9, 55, 'nearly ten in the morning'],
    [9, 59, 'nearly ten in the morning'],
    [11, 58, 'nearly midday'],
    [23, 56, 'nearly midnight'],
    [17, 57, 'nearly six in the evening'],
  ])('says "nearly" for %i:%i', (hour, minute, expected) => {
    expect(timePhrase(hour, minute)).toBe(expected)
  })

  it.each([
    [9, 25, 'half past nine in the morning'],
    [9, 30, 'half past nine in the morning'],
    [9, 34, 'half past nine in the morning'],
    [23, 30, 'half past eleven in the evening'],
  ])('says "half past" for %i:%i', (hour, minute, expected) => {
    expect(timePhrase(hour, minute)).toBe(expected)
  })

  it.each([
    [9, 5, 'five past nine in the morning'],
    [9, 7, 'five past nine in the morning'],
    [9, 8, 'ten past nine in the morning'],
    [13, 10, 'ten past one in the afternoon'],
    [9, 15, 'quarter past nine in the morning'],
    [9, 17, 'quarter past nine in the morning'],
    [9, 18, 'twenty past nine in the morning'],
    [9, 24, 'twenty-five past nine in the morning'],
  ])('says "past" for %i:%i', (hour, minute, expected) => {
    expect(timePhrase(hour, minute)).toBe(expected)
  })

  it.each([
    [9, 35, 'twenty-five to ten in the morning'],
    [9, 40, 'twenty to ten in the morning'],
    [9, 45, 'quarter to ten in the morning'],
    [9, 50, 'ten to ten in the morning'],
    [9, 54, 'five to ten in the morning'],
    [11, 45, 'quarter to midday'],
    [23, 45, 'quarter to midnight'],
    [0, 40, 'twenty to one in the morning'],
  ])('says "to" for %i:%i', (hour, minute, expected) => {
    expect(timePhrase(hour, minute)).toBe(expected)
  })

  it.each([
    [1, 'one'],
    [2, 'two'],
    [3, 'three'],
    [4, 'four'],
    [5, 'five'],
    [6, 'six'],
    [7, 'seven'],
    [8, 'eight'],
    [9, 'nine'],
    [10, 'ten'],
    [11, 'eleven'],
  ])('names %i o\'clock in the morning as "%s"', (hour, word) => {
    expect(timePhrase(hour, 0)).toBe(`just gone ${word} in the morning`)
  })

  it('switches period names at 12:00 and 18:00', () => {
    expect(timePhrase(11, 0)).toBe('just gone eleven in the morning')
    expect(timePhrase(12, 0)).toBe('just gone midday')
    expect(timePhrase(13, 0)).toBe('just gone one in the afternoon')
    expect(timePhrase(17, 0)).toBe('just gone five in the afternoon')
    expect(timePhrase(18, 0)).toBe('just gone six in the evening')
    expect(timePhrase(23, 0)).toBe('just gone eleven in the evening')
  })
})

describe('londonHourAndMinute', () => {
  it('matches UTC in winter (GMT)', () => {
    expect(londonHourAndMinute(new Date('2026-01-15T12:34:00Z'))).toEqual({ hour: 12, minute: 34 })
  })

  it('is an hour ahead of UTC in summer (BST)', () => {
    expect(londonHourAndMinute(new Date('2026-07-01T12:34:00Z'))).toEqual({ hour: 13, minute: 34 })
  })

  it('jumps from 00:59 GMT to 02:00 BST at the spring clock change', () => {
    expect(londonHourAndMinute(new Date('2026-03-29T00:59:00Z'))).toEqual({ hour: 0, minute: 59 })
    expect(londonHourAndMinute(new Date('2026-03-29T01:00:00Z'))).toEqual({ hour: 2, minute: 0 })
  })

  it('repeats the 01:00 hour at the autumn clock change', () => {
    expect(londonHourAndMinute(new Date('2026-10-25T00:59:00Z'))).toEqual({ hour: 1, minute: 59 })
    expect(londonHourAndMinute(new Date('2026-10-25T01:00:00Z'))).toEqual({ hour: 1, minute: 0 })
  })

  it('reports local midnight as hour 0, not 24', () => {
    expect(londonHourAndMinute(new Date('2026-01-15T00:00:00Z'))).toEqual({ hour: 0, minute: 0 })
    expect(londonHourAndMinute(new Date('2026-07-01T23:05:00Z'))).toEqual({ hour: 0, minute: 5 })
  })
})

describe('londonTimePhrase', () => {
  it('phrases the London time of the given instant', () => {
    expect(londonTimePhrase(new Date('2026-07-01T07:30:00Z'))).toBe('half past eight in the morning')
    expect(londonTimePhrase(new Date('2026-01-15T07:30:00Z'))).toBe('half past seven in the morning')
  })
})

describe('msUntilNextMinute', () => {
  const MINUTE = 60_000

  it('waits the remainder of the current minute', () => {
    expect(msUntilNextMinute(Date.UTC(2026, 0, 1, 12, 0, 45))).toBe(15_000)
    expect(msUntilNextMinute(Date.UTC(2026, 0, 1, 12, 0, 0, 1))).toBe(MINUTE - 1)
  })

  it('waits a whole minute when exactly on the minute, so a tick never fires twice at once', () => {
    expect(msUntilNextMinute(Date.UTC(2026, 0, 1, 12, 0, 0))).toBe(MINUTE)
  })
})
