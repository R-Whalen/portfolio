import { render, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mockMatchMedia } from '@/test/browser-mocks'
import { ParallaxFallback } from './ParallaxFallback'

const REDUCED = '(prefers-reduced-motion: reduce)'

// Scrolling is observable through the custom property the fallback writes on the scene.
const progress = (scene: HTMLElement) => scene.style.getPropertyValue('--scroll-p')

const setScroll = (y: number) => Object.defineProperty(window, 'scrollY', { value: y, configurable: true })

function setup({ native = false, reduced = false, scene = true } = {}) {
  setScroll(0)
  vi.stubGlobal('CSS', { supports: (declaration: string) => native && declaration.startsWith('animation-timeline') })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => callback(0))
  mockMatchMedia({ [REDUCED]: reduced })
  const element = document.createElement('div')
  element.setAttribute('data-scene', '')
  if (scene) document.body.append(element)
  return element
}

const scrollTo = (y: number) => {
  setScroll(y)
  window.dispatchEvent(new Event('scroll'))
}

describe('ParallaxFallback', () => {
  it('drives the scene by script when the browser has no scroll timelines', async () => {
    const scene = setup()
    render(<ParallaxFallback />)
    await waitFor(() => expect(progress(scene)).toBe('0.0000'))

    scrollTo(10_000)
    expect(progress(scene)).toBe('1.0000')
  })

  it.each([
    ['scroll timelines are native', { native: true }],
    ['the visitor prefers reduced motion', { reduced: true }],
    ['there is no scene on the page', { scene: false }],
  ])('leaves the scene alone when %s', async (_, options) => {
    const scene = setup(options)
    render(<ParallaxFallback />)
    await vi.dynamicImportSettled()
    scrollTo(10_000)

    expect(progress(scene)).toBe('')
  })

  it('stops following the scroll on unmount', async () => {
    const scene = setup()
    const { unmount } = render(<ParallaxFallback />)
    await waitFor(() => expect(progress(scene)).toBe('0.0000'))
    unmount()
    scrollTo(10_000)

    expect(progress(scene)).toBe('0.0000')
  })

  it('never starts if it unmounts before the module has loaded', async () => {
    const scene = setup()
    const { unmount } = render(<ParallaxFallback />)
    unmount()
    await vi.dynamicImportSettled()
    scrollTo(10_000)

    expect(progress(scene)).toBe('')
  })
})
