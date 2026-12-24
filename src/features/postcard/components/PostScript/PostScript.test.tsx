import { act, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PostScript } from './PostScript'

// 11:04:30 in London (BST), 30 seconds before the phrase moves from "just gone" to "five past".
const JUST_BEFORE_FIVE_PAST = Date.UTC(2026, 5, 15, 10, 4, 30)

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(JUST_BEFORE_FIVE_PAST)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('PostScript', () => {
  it('gives the London time in words', () => {
    render(<PostScript weather={null} />)
    expect(screen.getByText('P.S. It’s just gone eleven in the morning here.')).toBeInTheDocument()
  })

  it('adds the weather when there is some', () => {
    render(<PostScript weather={{ temperature: '14', condition: 'a bit cloudy' }} />)
    expect(screen.getByText('P.S. It’s just gone eleven in the morning here, 14°C and a bit cloudy.')).toBeInTheDocument()
  })

  it('shows a minus sign for sub-zero temperatures as given', () => {
    render(<PostScript weather={{ temperature: '\u22123', condition: 'foggy' }} />)
    expect(screen.getByText(/here, \u22123°C and foggy\.$/)).toBeInTheDocument()
  })

  it('changes the phrase on the minute, not up to a minute late', () => {
    render(<PostScript weather={null} />)
    act(() => vi.advanceTimersByTime(29_999))
    expect(screen.getByText(/just gone eleven/)).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByText('P.S. It’s five past eleven in the morning here.')).toBeInTheDocument()
  })

  it('keeps ticking every minute after that', () => {
    render(<PostScript weather={null} />)
    act(() => vi.advanceTimersByTime(30_000 + 5 * 60_000))
    expect(screen.getByText('P.S. It’s ten past eleven in the morning here.')).toBeInTheDocument()
  })

  it('stops ticking when unmounted', () => {
    const { unmount } = render(<PostScript weather={null} />)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('renders nothing on the server, where the visitor’s clock is unknown', () => {
    expect(renderToString(<PostScript weather={{ temperature: '14', condition: 'foggy' }} />)).toBe('')
  })
})
