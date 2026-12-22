import { describe, it, expect } from 'vitest'
import { mockPerformanceEntries } from '@/test/browser-mocks'
import { measurePageWeight } from './page-weight'

const resource = (name: string, transferSize: number, extra: Partial<PerformanceResourceTiming> = {}) => ({
  name,
  transferSize,
  decodedBodySize: transferSize,
  initiatorType: 'other',
  ...extra,
})

describe('measurePageWeight', () => {
  it('reports zeros when the browser exposes nothing', () => {
    mockPerformanceEntries({})
    expect(measurePageWeight()).toEqual({ bytes: 0, scriptBytes: 0, requests: 0, approximate: false })
  })

  it('adds the document to the resources and counts it as a request', () => {
    mockPerformanceEntries({
      navigation: [{ transferSize: 5000 }],
      resource: [resource('https://x.test/a.css', 1000), resource('https://x.test/b.png', 2000)],
    })
    expect(measurePageWeight()).toEqual({ bytes: 8000, scriptBytes: 0, requests: 3, approximate: false })
  })

  it('counts scripts by initiator type or by .js file name', () => {
    mockPerformanceEntries({
      resource: [
        resource('https://x.test/chunk', 100, { initiatorType: 'script' }),
        resource('https://x.test/app.js?v=2', 200),
        resource('https://x.test/main.js', 50),
        resource('https://x.test/app.json', 400),
      ],
    })
    expect(measurePageWeight()).toMatchObject({ bytes: 750, scriptBytes: 350 })
  })

  it('flags the figure as approximate when a resource hides its size', () => {
    mockPerformanceEntries({
      resource: [resource('https://x.test/a.css', 100), resource('https://other.test/t.js', 0, { decodedBodySize: 0 })],
    })
    expect(measurePageWeight()).toMatchObject({ bytes: 100, requests: 2, approximate: true })
  })

  it('does not flag a resource that reports a transfer size but no body size', () => {
    mockPerformanceEntries({ resource: [resource('https://x.test/a.css', 100, { decodedBodySize: 0 })] })
    expect(measurePageWeight().approximate).toBe(false)
  })

  it('does not flag a cached resource that still reports a body size', () => {
    mockPerformanceEntries({ resource: [resource('https://x.test/a.css', 0, { decodedBodySize: 900 })] })
    expect(measurePageWeight().approximate).toBe(false)
  })
})
