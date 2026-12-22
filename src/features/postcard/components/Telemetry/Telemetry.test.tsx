import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Telemetry as TelemetryData } from '../../hooks/useTelemetry'
import { Telemetry } from './Telemetry'

const useTelemetry = vi.hoisted(() => vi.fn<() => TelemetryData>())
vi.mock('../../hooks/useTelemetry', () => ({ useTelemetry }))

// dom-accessibility-api drops the space before the visually-hidden suffix, so allow for it.
const SHOW = /^Show ?page figures$/
const HIDE = /^Hide ?page figures$/

const waiting: TelemetryData = { vitals: {}, weight: null, connection: null }
const measured: TelemetryData = {
  vitals: {
    lcp: { value: 1234, rating: 'good' },
    fcp: { value: 800, rating: 'good' },
    ttfb: { value: 120.4, rating: 'needs-improvement' },
    cls: { value: 0.1234, rating: 'poor' },
    inp: { value: 250.6, rating: 'good' },
  },
  weight: { bytes: 2.5 * 1024 * 1024, scriptBytes: 150 * 1024, requests: 14, approximate: false },
  connection: '4g',
}

const cell = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling as HTMLElement

beforeEach(() => {
  useTelemetry.mockReturnValue(waiting)
})

describe('Telemetry toggle', () => {
  it('starts collapsed, offering to show the figures', () => {
    const { container } = render(<Telemetry />)
    const button = screen.getByRole('button', { name: SHOW })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(container.querySelector('section')).toHaveAttribute('data-open', 'false')
  })

  it('opens and closes, keeping aria-expanded, data-open and the label in step', async () => {
    const { container } = render(<Telemetry />)
    await userEvent.click(screen.getByRole('button', { name: SHOW }))

    const button = screen.getByRole('button', { name: HIDE })
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(container.querySelector('section')).toHaveAttribute('data-open', 'true')

    await userEvent.click(button)
    expect(screen.getByRole('button', { name: SHOW })).toHaveAttribute('aria-expanded', 'false')
    expect(container.querySelector('section')).toHaveAttribute('data-open', 'false')
  })
})

describe('Telemetry while waiting for measurements', () => {
  it('says each vital is being measured', () => {
    render(<Telemetry />)
    for (const label of ['Lit in', 'First paint', 'Server reply', 'Layout shift']) {
      expect(within(cell(label)).getByText('Measuring')).toBeInTheDocument()
    }
  })

  it('asks for a first tap before interaction can be measured', () => {
    render(<Telemetry />)
    expect(within(cell('Tap to response')).getByText('Waiting for your first tap or click')).toBeInTheDocument()
  })

  it('shows page weight as measuring and has no headline time or connection row', () => {
    render(<Telemetry />)
    for (const label of ['Transferred', 'JavaScript', 'Requests']) {
      expect(within(cell(label)).getByText('Measuring')).toBeInTheDocument()
    }
    expect(screen.queryByText('Connection')).not.toBeInTheDocument()
    expect(document.querySelector('.summary')).toBeNull()
  })
})

describe('Telemetry with measurements', () => {
  beforeEach(() => {
    useTelemetry.mockReturnValue(measured)
  })

  it('formats each vital with its unit and rating', () => {
    render(<Telemetry />)
    expect(cell('Lit in')).toHaveTextContent(/^1\.23 s seconds/)
    expect(within(cell('Lit in')).getByText('Good')).toHaveAttribute('data-rating', 'good')
    expect(cell('First paint')).toHaveTextContent(/^0\.80 s seconds/)
    expect(cell('Server reply')).toHaveTextContent(/^120 ms milliseconds/)
    expect(within(cell('Server reply')).getByText('Needs work')).toHaveAttribute('data-rating', 'needs-improvement')
    expect(cell('Layout shift')).toHaveTextContent('0.123')
    expect(within(cell('Layout shift')).getByText('Poor')).toHaveAttribute('data-rating', 'poor')
    expect(cell('Tap to response')).toHaveTextContent(/^251 ms milliseconds/)
  })

  it('formats page weight, switching to MB above a megabyte', () => {
    render(<Telemetry />)
    expect(cell('Transferred')).toHaveTextContent('2.50 MB')
    expect(cell('JavaScript')).toHaveTextContent('150.0 kB')
    expect(cell('Requests')).toHaveTextContent('14')
  })

  it('headlines the lit-in time once known', () => {
    const { container } = render(<Telemetry />)
    expect(container.querySelector('.summary')).toHaveTextContent(/^Lit in 1\.23 s seconds$/)
  })

  it('shows the connection row when the browser reports one', () => {
    render(<Telemetry />)
    expect(cell('Connection')).toHaveTextContent('4g')
  })

  it('prefixes the sizes with "About" when some were hidden from the browser', () => {
    useTelemetry.mockReturnValue({
      ...measured,
      weight: { bytes: 2048, scriptBytes: 1024, requests: 3, approximate: true },
    })
    render(<Telemetry />)

    expect(cell('Transferred')).toHaveTextContent('About 2.0 kB')
    expect(cell('JavaScript')).toHaveTextContent('About 1.0 kB')
    expect(cell('Requests')).toHaveTextContent(/^3$/)
  })
})
