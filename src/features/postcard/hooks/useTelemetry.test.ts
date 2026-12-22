import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockPerformanceEntries, mockPerformanceObserver } from '@/test/browser-mocks'
import { useTelemetry } from './useTelemetry'

const vitals = vi.hoisted(() => ({
  onLCP: vi.fn(),
  onFCP: vi.fn(),
  onTTFB: vi.fn(),
  onCLS: vi.fn(),
  onINP: vi.fn(),
}))
vi.mock('web-vitals', () => vitals)

const resource = (name: string, transferSize: number) => ({
  name,
  initiatorType: name.endsWith('.js') ? 'script' : 'img',
  transferSize,
  decodedBodySize: transferSize * 2,
})

function setup(entries: Parameters<typeof mockPerformanceEntries>[0] = {}) {
  const observer = mockPerformanceObserver()
  mockPerformanceEntries(entries)
  const hook = renderHook(() => useTelemetry())
  return { ...hook, observer }
}

const settle = () => act(async () => vi.dynamicImportSettled())
const reportVital = (name: keyof typeof vitals, value: number, rating: string) =>
  act(() => vitals[name].mock.calls[0][0]({ value, rating }))

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  delete (navigator as { connection?: unknown }).connection
})

describe('useTelemetry vitals', () => {
  it('starts with nothing measured', async () => {
    const { result } = setup()
    await settle()
    expect(result.current).toEqual({ vitals: {}, weight: null, connection: null })
  })

  it('subscribes to every vital', async () => {
    setup()
    await settle()
    Object.values(vitals).forEach((subscribe) => expect(subscribe).toHaveBeenCalledTimes(1))
  })

  it('asks for every change in LCP and CLS, which keep moving until the visitor leaves', async () => {
    setup()
    await settle()
    expect(vitals.onLCP).toHaveBeenCalledWith(expect.any(Function), { reportAllChanges: true })
    expect(vitals.onCLS).toHaveBeenCalledWith(expect.any(Function), { reportAllChanges: true })
    expect(vitals.onFCP).toHaveBeenCalledWith(expect.any(Function))
  })

  it('records each reading by name with its rating', async () => {
    const { result } = setup()
    await settle()
    reportVital('onLCP', 1800, 'good')
    reportVital('onINP', 320, 'needs-improvement')

    expect(result.current.vitals).toEqual({
      lcp: { value: 1800, rating: 'good' },
      inp: { value: 320, rating: 'needs-improvement' },
    })
  })

  it('replaces a reading when the metric updates', async () => {
    const { result } = setup()
    await settle()
    reportVital('onCLS', 0.01, 'good')
    reportVital('onCLS', 0.3, 'poor')

    expect(result.current.vitals.cls).toEqual({ value: 0.3, rating: 'poor' })
  })

  it('does not subscribe if unmounted before the library loads', async () => {
    const { unmount } = setup()
    unmount()
    await settle()
    expect(vitals.onLCP).not.toHaveBeenCalled()
  })
})

describe('useTelemetry page weight', () => {
  const entries = {
    navigation: [{ transferSize: 5000 }],
    resource: [resource('https://example.com/a.js', 20_000), resource('https://example.com/b.png', 3000)],
  }

  it('measures after a short debounce, not immediately', async () => {
    const { result } = setup(entries)
    await settle()
    act(() => vi.advanceTimersByTime(399))
    expect(result.current.weight).toBeNull()

    act(() => vi.advanceTimersByTime(1))
    expect(result.current.weight).toMatchObject({ bytes: 28_000, scriptBytes: 20_000, requests: 3, approximate: false })
  })

  it('observes buffered resource timings', () => {
    const { observer } = setup(entries)
    expect(observer.instances[0].entryTypes).toEqual(['resource'])
  })

  it('re-measures once, after the last of a burst of new resources', async () => {
    const { result, observer } = setup(entries)
    await settle()
    act(() => vi.advanceTimersByTime(400))
    const first = result.current.weight

    mockPerformanceEntries({
      navigation: entries.navigation,
      resource: [...entries.resource, resource('https://example.com/c.js', 1000)],
    })
    act(() => observer.instances[0].emit([]))
    act(() => vi.advanceTimersByTime(300))
    act(() => observer.instances[0].emit([]))
    act(() => vi.advanceTimersByTime(300))
    expect(result.current.weight).toBe(first)

    act(() => vi.advanceTimersByTime(100))
    expect(result.current.weight).toMatchObject({ bytes: 29_000, requests: 4 })
  })

  it('reports the connection type when the browser offers one', async () => {
    Object.defineProperty(navigator, 'connection', { value: { effectiveType: '4g' }, configurable: true })
    const { result } = setup(entries)
    await settle()
    act(() => vi.advanceTimersByTime(400))

    expect(result.current.connection).toBe('4g')
  })

  it('leaves the connection null when the browser does not say', async () => {
    const { result } = setup(entries)
    await settle()
    act(() => vi.advanceTimersByTime(400))

    expect(result.current.connection).toBeNull()
  })

  it('still measures when PerformanceObserver is unavailable', async () => {
    vi.stubGlobal('PerformanceObserver', undefined)
    mockPerformanceEntries(entries)
    const { result } = renderHook(() => useTelemetry())
    await settle()
    act(() => vi.advanceTimersByTime(400))

    expect(result.current.weight).not.toBeNull()
  })

  it('disconnects the observer and drops the pending measurement on unmount', async () => {
    const { result, unmount, observer } = setup(entries)
    await settle()
    unmount()
    act(() => vi.advanceTimersByTime(1000))

    expect(observer.instances[0].disconnected).toBe(true)
    expect(result.current.weight).toBeNull()
  })
})
