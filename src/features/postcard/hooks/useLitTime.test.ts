import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockPerformanceEntries, mockPerformanceObserver } from '@/test/browser-mocks'
import { useLitTime } from './useLitTime'

function setReadyState(state: DocumentReadyState) {
  vi.spyOn(document, 'readyState', 'get').mockReturnValue(state)
}

beforeEach(() => {
  vi.useFakeTimers()
  setReadyState('complete')
})

describe('useLitTime', () => {
  it('is null until something has been measured', () => {
    mockPerformanceObserver()
    mockPerformanceEntries({})
    const { result } = renderHook(() => useLitTime())
    act(() => vi.advanceTimersByTime(600))
    expect(result.current).toBeNull()
  })

  it('reports the last largest-contentful-paint entry, 600 ms after load', () => {
    const { instances } = mockPerformanceObserver()
    mockPerformanceEntries({})
    const { result } = renderHook(() => useLitTime())
    act(() => instances[0].emit([{ startTime: 900 }, { startTime: 1450 }]))

    act(() => vi.advanceTimersByTime(599))
    expect(result.current).toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe(1450)
  })

  it('counts a paint that happened before the page hydrated', () => {
    mockPerformanceObserver({ 'largest-contentful-paint': [{ startTime: 640 }] })
    mockPerformanceEntries({})
    const { result } = renderHook(() => useLitTime())
    act(() => vi.advanceTimersByTime(600))

    expect(result.current).toBe(640)
  })

  it('keeps the last paint when a later batch is empty', () => {
    const { instances } = mockPerformanceObserver()
    mockPerformanceEntries({})
    const { result } = renderHook(() => useLitTime())
    act(() => instances[0].emit([{ startTime: 900 }]))
    act(() => instances[0].emit([]))
    act(() => vi.advanceTimersByTime(600))

    expect(result.current).toBe(900)
  })

  it('falls back to the navigation timing where the browser has no LCP', () => {
    mockPerformanceObserver()
    mockPerformanceEntries({ navigation: [{ loadEventEnd: 800, domContentLoadedEventEnd: 500 }] })
    const { result } = renderHook(() => useLitTime())
    act(() => vi.advanceTimersByTime(600))

    expect(result.current).toBe(800)
  })

  it('falls back the same way when PerformanceObserver throws', () => {
    vi.stubGlobal(
      'PerformanceObserver',
      class {
        constructor() {
          throw new Error('unsupported')
        }
      },
    )
    mockPerformanceEntries({ navigation: [{ loadEventEnd: 0, domContentLoadedEventEnd: 500 }] })
    const { result } = renderHook(() => useLitTime())
    act(() => vi.advanceTimersByTime(600))

    expect(result.current).toBe(500)
  })

  it('waits for the window load event when the page is still loading', () => {
    setReadyState('loading')
    const { instances } = mockPerformanceObserver()
    mockPerformanceEntries({})
    const { result } = renderHook(() => useLitTime())
    act(() => instances[0].emit([{ startTime: 700 }]))
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current).toBeNull()

    act(() => {
      window.dispatchEvent(new Event('load'))
      vi.advanceTimersByTime(600)
    })
    expect(result.current).toBe(700)
  })

  it('disconnects and cancels the pending read on unmount', () => {
    const { instances } = mockPerformanceObserver()
    mockPerformanceEntries({})
    const { result, unmount } = renderHook(() => useLitTime())
    act(() => instances[0].emit([{ startTime: 700 }]))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
    act(() => vi.advanceTimersByTime(5000))

    expect(instances[0].disconnected).toBe(true)
    expect(result.current).toBeNull()
  })

  it('does not start reading if it unmounts before the page has loaded', () => {
    setReadyState('loading')
    mockPerformanceObserver()
    mockPerformanceEntries({})
    const { unmount } = renderHook(() => useLitTime())
    unmount()
    window.dispatchEvent(new Event('load'))

    expect(vi.getTimerCount()).toBe(0)
  })
})
