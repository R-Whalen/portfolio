import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stops } from '@/data/timeline'
import { Timeline } from './Timeline'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(Date.UTC(2026, 5, 15)))
})

afterEach(() => {
  vi.useRealTimers()
})

const at = (item: Element) => Number((item as HTMLElement).style.getPropertyValue('--at'))

describe('Timeline', () => {
  it('is a labelled section listing every stop in order, then an unknown next stop', () => {
    render(<Timeline />)
    expect(screen.getByRole('region', { name: /timeline/i })).toHaveAttribute('id', 'timeline')

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(stops.length + 1)
    stops.forEach((stop, i) => expect(items[i]).toHaveTextContent(stop.name))
    expect(items.at(-1)).toHaveTextContent('Next stop: still to be decided')
  })

  it('places main-line stops left to right, ending at the terminus, with the branch inside the line', () => {
    const { container } = render(<Timeline />)
    const items = [...container.querySelectorAll('li')]
    const main = items.filter((item) => item.getAttribute('data-line') === 'main').map(at)

    expect(main).toEqual([...main].sort((a, b) => a - b))
    expect(main.at(-1)).toBe(1)
    items.forEach((item) => {
      expect(at(item)).toBeGreaterThanOrEqual(0)
      expect(at(item)).toBeLessThanOrEqual(1)
    })
  })

  it('marks how far along the line today is, short of the terminus', () => {
    const { container } = render(<Timeline />)
    const now = Number((container.querySelector('[style*="--now"]') as HTMLElement).style.getPropertyValue('--now'))
    expect(now).toBeGreaterThan(0)
    expect(now).toBeLessThan(1)
  })
})
