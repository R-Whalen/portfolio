import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockPerformanceEntries, mockPerformanceObserver } from '@/test/browser-mocks'
import { Telemetry } from './Telemetry'

// web-vitals is the process boundary: the real hook runs, and the test plays the part of the browser's measurements.
const vitals = vi.hoisted(() => ({
  onLCP: vi.fn(),
  onFCP: vi.fn(),
  onTTFB: vi.fn(),
  onCLS: vi.fn(),
  onINP: vi.fn(),
}))
vi.mock('web-vitals', () => vitals)

// dom-accessibility-api drops the space before the visually-hidden suffix, so allow for it.
const SHOW = /^Show ?page figures$/
const HIDE = /^Hide ?page figures$/

const resource = (name: string, transferSize: number, decodedBodySize = transferSize) => ({
  name,
  initiatorType: 'other',
  transferSize,
  decodedBodySize,
})

const cell = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling as HTMLElement
const summary = () => screen.queryByText('Lit in', { selector: 'p' })
const report = (name: keyof typeof vitals, value: number, rating: string) =>
  act(() => vitals[name].mock.calls[0][0]({ value, rating }))

async function renderTelemetry(entries: Parameters<typeof mockPerformanceEntries>[0] = {}) {
  mockPerformanceObserver()
  mockPerformanceEntries(entries)
  const view = render(<Telemetry />)
  await act(async () => vi.dynamicImportSettled())
  return view
}

const measureWeight = () => act(() => vi.advanceTimersByTime(400))

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  delete (navigator as { connection?: unknown }).connection
})

describe('Telemetry toggle', () => {
  it('starts collapsed, then opens and closes, keeping aria-expanded, data-open and the label in step', async () => {
    await renderTelemetry()
    const panel = screen.getByRole('region', { name: 'This page, right now' })
    expect(screen.getByRole('button', { name: SHOW })).toHaveAttribute('aria-expanded', 'false')
    expect(panel).toHaveAttribute('data-open', 'false')

    fireEvent.click(screen.getByRole('button', { name: SHOW }))
    expect(screen.getByRole('button', { name: HIDE })).toHaveAttribute('aria-expanded', 'true')
    expect(panel).toHaveAttribute('data-open', 'true')

    fireEvent.click(screen.getByRole('button', { name: HIDE }))
    expect(screen.getByRole('button', { name: SHOW })).toHaveAttribute('aria-expanded', 'false')
    expect(panel).toHaveAttribute('data-open', 'false')
  })
})

describe('Telemetry while waiting for measurements', () => {
  it('says each figure is being measured, asks for a first tap, and has no headline time or connection row', async () => {
    await renderTelemetry()

    for (const label of ['Lit in', 'First paint', 'Server reply', 'Layout shift', 'Transferred', 'JavaScript', 'Requests']) {
      expect(within(cell(label)).getByText('Measuring')).toBeInTheDocument()
    }
    expect(within(cell('Tap to response')).getByText('Waiting for your first tap or click')).toBeInTheDocument()
    expect(screen.queryByText('Connection')).not.toBeInTheDocument()
    expect(summary()).not.toBeInTheDocument()
  })
})

describe('Telemetry with measurements', () => {
  const measured = {
    navigation: [{ transferSize: 1_048_576 }],
    resource: [
      { ...resource('https://example.com/app.js', 153_600), initiatorType: 'script' },
      resource('https://example.com/hero.png', 1_419_264),
    ],
  }

  async function renderMeasured() {
    await renderTelemetry(measured)
    report('onLCP', 1234, 'good')
    report('onFCP', 800, 'good')
    report('onTTFB', 120.4, 'needs-improvement')
    report('onCLS', 0.1234, 'poor')
    report('onINP', 250.6, 'good')
    measureWeight()
  }

  it('formats each vital with its unit and rating', async () => {
    await renderMeasured()

    expect(cell('Lit in')).toHaveTextContent(/^1\.23 s seconds/)
    expect(within(cell('Lit in')).getByText('Good')).toHaveAttribute('data-rating', 'good')
    expect(cell('First paint')).toHaveTextContent(/^0\.80 s seconds/)
    expect(cell('Server reply')).toHaveTextContent(/^120 ms milliseconds/)
    expect(within(cell('Server reply')).getByText('Needs work')).toHaveAttribute('data-rating', 'needs-improvement')
    expect(cell('Layout shift')).toHaveTextContent('0.123')
    expect(within(cell('Layout shift')).getByText('Poor')).toHaveAttribute('data-rating', 'poor')
    expect(cell('Tap to response')).toHaveTextContent(/^251 ms milliseconds/)
  })

  it('formats page weight, switching to MB above a megabyte', async () => {
    await renderMeasured()

    expect(cell('Transferred')).toHaveTextContent('2.50 MB')
    expect(cell('JavaScript')).toHaveTextContent('150.0 kB')
    expect(cell('Requests')).toHaveTextContent('3')
  })

  it('headlines the lit-in time once known', async () => {
    await renderMeasured()
    expect(summary()).toHaveTextContent(/^Lit in 1\.23 s seconds$/)
  })

  it('shows the connection row only when the browser reports one', async () => {
    Object.defineProperty(navigator, 'connection', { value: { effectiveType: '4g' }, configurable: true })
    await renderMeasured()
    expect(cell('Connection')).toHaveTextContent('4g')
  })

  it('prefixes the sizes with "About" when some were hidden from the browser', async () => {
    await renderTelemetry({
      navigation: [{ transferSize: 1024 }],
      resource: [{ ...resource('https://cdn.test/app.js', 1024), initiatorType: 'script' }, resource('https://other.test/a.png', 0)],
    })
    measureWeight()

    expect(cell('Transferred')).toHaveTextContent('About 2.0 kB')
    expect(cell('JavaScript')).toHaveTextContent('About 1.0 kB')
    expect(cell('Requests')).toHaveTextContent(/^3$/)
  })
})
