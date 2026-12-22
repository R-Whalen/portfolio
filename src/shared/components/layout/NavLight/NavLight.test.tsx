import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockIntersectionObserver } from '@/test/browser-mocks'
import { NavLight } from './NavLight'

const usePathname = vi.hoisted(() => vi.fn(() => '/'))
vi.mock('next/navigation', () => ({ usePathname }))

const HEIGHT = 64

function addPage({ sentinel = true } = {}) {
  document.head.innerHTML = '<meta name="theme-color" content="#000000">'
  const header = document.createElement('header')
  header.id = 'site-header'
  Object.defineProperty(header, 'offsetHeight', { value: HEIGHT })
  document.body.append(header)
  const marker = document.createElement('div')
  if (sentinel) {
    marker.setAttribute('data-nav-sentinel', '')
    document.body.append(marker)
  }
  return { header, marker }
}

const meta = () => document.querySelector('meta[name="theme-color"]')!.getAttribute('content')
const scrollTo = (target: Element, isIntersecting: boolean, top: number) => ({
  target,
  isIntersecting,
  boundingClientRect: { top } as DOMRectReadOnly,
})

beforeEach(() => {
  usePathname.mockReturnValue('/')
})

describe('NavLight', () => {
  it('watches the sentinel, offset by the header height so it is judged from under the header', () => {
    const { instances } = mockIntersectionObserver()
    const { marker } = addPage()
    render(<NavLight headerId="site-header" />)

    expect(instances[0].observed).toEqual([marker])
    expect(instances[0].options).toEqual({ rootMargin: `-${HEIGHT}px 0px 0px 0px` })
  })

  it('lights the header once the sentinel has scrolled up under it', () => {
    const { instances } = mockIntersectionObserver()
    const { header, marker } = addPage()
    render(<NavLight headerId="site-header" />)
    act(() => instances[0].trigger([scrollTo(marker, false, 10)]))

    expect(header).toHaveAttribute('data-lit', 'true')
  })

  it('unlights the header when the sentinel is back in view', () => {
    const { instances } = mockIntersectionObserver()
    const { header, marker } = addPage()
    render(<NavLight headerId="site-header" />)
    act(() => instances[0].trigger([scrollTo(marker, false, 10)]))
    act(() => instances[0].trigger([scrollTo(marker, true, 300)]))

    expect(header).toHaveAttribute('data-lit', 'false')
  })

  it('stays unlit while the sentinel is below the viewport', () => {
    const { instances } = mockIntersectionObserver()
    const { header, marker } = addPage()
    render(<NavLight headerId="site-header" />)
    act(() => instances[0].trigger([scrollTo(marker, false, 2000)]))

    expect(header).toHaveAttribute('data-lit', 'false')
  })

  it('acts on the latest entry when several arrive together', () => {
    const { instances } = mockIntersectionObserver()
    const { header, marker } = addPage()
    render(<NavLight headerId="site-header" />)
    act(() => instances[0].trigger([scrollTo(marker, false, 10), scrollTo(marker, true, 300)]))

    expect(header).toHaveAttribute('data-lit', 'false')
  })

  it('keeps the browser chrome colour in step with the header', () => {
    const { instances } = mockIntersectionObserver()
    const { marker } = addPage()
    render(<NavLight headerId="site-header" />)
    act(() => instances[0].trigger([scrollTo(marker, true, 300)]))
    const unlit = meta()
    act(() => instances[0].trigger([scrollTo(marker, false, 10)]))

    expect(meta()).not.toBe(unlit)
    expect(meta()).toBe('#141527')
  })

  it('disconnects and clears the lit state on unmount', () => {
    const { instances } = mockIntersectionObserver()
    const { header, marker } = addPage()
    const { unmount } = render(<NavLight headerId="site-header" />)
    act(() => instances[0].trigger([scrollTo(marker, false, 10)]))
    unmount()

    expect(instances[0].disconnected).toBe(true)
    expect(header).not.toHaveAttribute('data-lit')
  })

  it('finds the sentinel afresh after a client-side navigation', () => {
    const { instances } = mockIntersectionObserver()
    addPage()
    const { rerender } = render(<NavLight headerId="site-header" />)
    usePathname.mockReturnValue('/elsewhere')
    rerender(<NavLight headerId="site-header" />)

    expect(instances).toHaveLength(2)
    expect(instances[0].disconnected).toBe(true)
  })

  it('treats a page with no sentinel as always lit, through the chrome colour', () => {
    const { instances } = mockIntersectionObserver()
    const { header } = addPage({ sentinel: false })
    render(<NavLight headerId="site-header" />)

    expect(instances).toHaveLength(0)
    expect(header).not.toHaveAttribute('data-lit')
    expect(meta()).toBe('#141527')
  })

  it('does nothing when the header is not on the page', () => {
    const { instances } = mockIntersectionObserver()
    render(<NavLight headerId="missing" />)
    expect(instances).toHaveLength(0)
  })
})
