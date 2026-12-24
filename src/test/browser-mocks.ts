import { onTestFinished, vi } from 'vitest'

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
  options: IntersectionObserverInit | undefined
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

    constructor(private readonly callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      this.handle = {
        options,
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

// Models the parts of the platform contract the site relies on: `observe()` needs a `type` or `entryTypes`, an
// observer only hears about entries once it is observing, and entries recorded before `observe()` are replayed only
// when asked for with `buffered: true`.
export function mockPerformanceObserver(recorded: Record<string, unknown[]> = {}) {
  const instances: FakePerformanceObserver[] = []

  class FakeObserver {
    static supportedEntryTypes = ['navigation', 'resource', 'paint', 'largest-contentful-paint', 'layout-shift']
    private readonly handle: FakePerformanceObserver

    constructor(private readonly callback: PerformanceObserverCallback) {
      this.handle = {
        entryTypes: [],
        disconnected: false,
        emit: (entries) => {
          if (this.handle.entryTypes.length && !this.handle.disconnected) this.deliver(entries)
        },
      }
      instances.push(this.handle)
    }

    private deliver(entries: unknown[]) {
      this.callback({ getEntries: () => entries } as PerformanceObserverEntryList, this as unknown as PerformanceObserver)
    }

    observe(options: { type?: string; entryTypes?: string[]; buffered?: boolean }) {
      const types = options.entryTypes ?? (options.type ? [options.type] : [])
      if (!types.length) throw new TypeError("Failed to execute 'observe': either 'type' or 'entryTypes' must be given")
      this.handle.entryTypes.push(...types)
      const replay = options.buffered && options.type ? (recorded[options.type] ?? []) : []
      if (replay.length) this.deliver(replay)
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

const POPOVER_OPEN = 'data-popover-open'

// jsdom has no Popover API. This gives `[popover]` elements show/hide, `beforetoggle`/`toggle` events with the
// right `newState`, `:popover-open` matching, and the open/close wiring of a `popovertarget` button. It does not
// light-dismiss (outside click, Escape): a test that needs that calls `hidePopover()` itself.
export function mockPopover() {
  const toggle = (element: HTMLElement, newState: 'open' | 'closed') => {
    const oldState = element.hasAttribute(POPOVER_OPEN) ? 'open' : 'closed'
    if (oldState === newState) return
    element.dispatchEvent(new ToggleEvent('beforetoggle', { oldState, newState }))
    // jsdom's own stylesheet hides every [popover] it cannot match as :popover-open, which also blocks focus.
    element.style.display = newState === 'open' ? 'block' : ''
    if (newState === 'open') element.setAttribute(POPOVER_OPEN, '')
    else element.removeAttribute(POPOVER_OPEN)
    element.dispatchEvent(new ToggleEvent('toggle', { oldState, newState }))
  }
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>
  proto.showPopover = function (this: HTMLElement) {
    toggle(this, 'open')
  }
  proto.hidePopover = function (this: HTMLElement) {
    toggle(this, 'closed')
  }

  const translate = (selector: string) => selector.replace(/:popover-open/g, `[${POPOVER_OPEN}]`)
  const matches = Element.prototype.matches
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector: string) {
    return matches.call(this, translate(selector))
  })
  const querySelector = Document.prototype.querySelector
  vi.spyOn(Document.prototype, 'querySelector').mockImplementation(function (this: Document, selector: string) {
    return querySelector.call(this, translate(selector))
  })

  const onClick = (event: MouseEvent) => {
    const trigger = (event.target as Element).closest('[popovertarget]')
    const target = trigger && document.getElementById(trigger.getAttribute('popovertarget') ?? '')
    if (!target) return
    toggle(target, target.hasAttribute(POPOVER_OPEN) ? 'closed' : 'open')
  }
  document.addEventListener('click', onClick)

  onTestFinished(() => {
    document.removeEventListener('click', onClick)
    delete proto.showPopover
    delete proto.hidePopover
  })
}
