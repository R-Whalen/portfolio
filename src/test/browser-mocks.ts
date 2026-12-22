import { vi } from 'vitest'

// jsdom lacks most of the browser APIs the site leans on. These fakes are installed per test, and
// `unstubGlobals` in vitest.config.mts removes them again. Each returns a handle so a test can drive the browser.

export type FakeMediaQuery = {
  matches: boolean
  set(matches: boolean): void
}

export function mockMatchMedia(initial: Record<string, boolean> = {}) {
  const queries = new Map<string, { matches: boolean; listeners: Set<(event: MediaQueryListEvent) => void> }>()

  const entry = (query: string) => {
    let current = queries.get(query)
    if (!current) {
      current = { matches: initial[query] ?? false, listeners: new Set() }
      queries.set(query, current)
    }
    return current
  }

  vi.stubGlobal('matchMedia', (query: string) => {
    const state = entry(query)
    return {
      get matches() {
        return state.matches
      },
      media: query,
      onchange: null,
      addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) => state.listeners.add(listener),
      removeEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
        state.listeners.delete(listener),
      addListener: (listener: (event: MediaQueryListEvent) => void) => state.listeners.add(listener),
      removeListener: (listener: (event: MediaQueryListEvent) => void) => state.listeners.delete(listener),
      dispatchEvent: () => true,
    }
  })

  return {
    query(query: string): FakeMediaQuery {
      const state = entry(query)
      return {
        get matches() {
          return state.matches
        },
        set(matches: boolean) {
          state.matches = matches
          state.listeners.forEach((listener) => listener({ matches, media: query } as MediaQueryListEvent))
        },
      }
    },
  }
}

export type FakeIntersectionObserver = {
  observed: Element[]
  disconnected: boolean
  trigger(entries: Array<Partial<IntersectionObserverEntry> & { target: Element }>): void
}

export function mockIntersectionObserver() {
  const instances: FakeIntersectionObserver[] = []

  class FakeObserver {
    readonly root = null
    readonly rootMargin = ''
    readonly thresholds: readonly number[] = []
    private readonly handle: FakeIntersectionObserver

    constructor(private readonly callback: IntersectionObserverCallback) {
      this.handle = {
        observed: [],
        disconnected: false,
        trigger: (entries) => this.callback(entries as IntersectionObserverEntry[], this as unknown as IntersectionObserver),
      }
      instances.push(this.handle)
    }

    observe(target: Element) {
      this.handle.observed.push(target)
    }
    unobserve(target: Element) {
      this.handle.observed = this.handle.observed.filter((item) => item !== target)
    }
    disconnect() {
      this.handle.disconnected = true
      this.handle.observed = []
    }
    takeRecords() {
      return []
    }
  }

  vi.stubGlobal('IntersectionObserver', FakeObserver)
  return { instances }
}

export type FakePerformanceObserver = {
  entryTypes: string[]
  disconnected: boolean
  emit(entries: unknown[]): void
}

export function mockPerformanceObserver() {
  const instances: FakePerformanceObserver[] = []

  class FakeObserver {
    static supportedEntryTypes = ['navigation', 'resource', 'paint', 'largest-contentful-paint', 'layout-shift']
    private readonly handle: FakePerformanceObserver

    constructor(private readonly callback: PerformanceObserverCallback) {
      this.handle = {
        entryTypes: [],
        disconnected: false,
        emit: (entries) =>
          this.callback({ getEntries: () => entries } as PerformanceObserverEntryList, this as unknown as PerformanceObserver),
      }
      instances.push(this.handle)
    }

    observe(options: { type?: string; entryTypes?: string[] }) {
      this.handle.entryTypes.push(...(options.entryTypes ?? (options.type ? [options.type] : [])))
    }
    disconnect() {
      this.handle.disconnected = true
    }
    takeRecords() {
      return []
    }
  }

  vi.stubGlobal('PerformanceObserver', FakeObserver)
  return { instances }
}

export function mockPerformanceEntries(entries: { navigation?: unknown[]; resource?: unknown[] }) {
  return vi.spyOn(performance, 'getEntriesByType').mockImplementation(((type: string) => {
    const found = (entries as Record<string, unknown[] | undefined>)[type]
    return (found ?? []) as never
  }) as typeof performance.getEntriesByType)
}

export function blockLocalStorage() {
  const fail = () => {
    throw new DOMException('Storage is blocked', 'SecurityError')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(fail)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail)
}

export function mockViewTransition() {
  const startViewTransition = vi.fn((update: () => void) => {
    update()
    return { finished: Promise.resolve(), ready: Promise.resolve(), updateCallbackDone: Promise.resolve() }
  })
  Object.defineProperty(document, 'startViewTransition', { value: startViewTransition, configurable: true })
  return {
    startViewTransition,
    restore() {
      delete (document as { startViewTransition?: unknown }).startViewTransition
    },
  }
}
