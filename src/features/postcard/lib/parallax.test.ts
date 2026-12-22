import { beforeEach, describe, it, expect, vi } from 'vitest'
import { startParallaxFallback } from './parallax'

function setViewport(scrollY: number, innerHeight = 1000) {
  Object.defineProperty(window, 'scrollY', { value: scrollY, configurable: true })
  Object.defineProperty(window, 'innerHeight', { value: innerHeight, configurable: true })
}

describe('startParallaxFallback', () => {
  let scene: HTMLElement
  let frames: FrameRequestCallback[]

  const flushFrames = () => frames.splice(0).forEach((frame) => frame(0))
  const progress = () => scene.style.getPropertyValue('--scroll-p')

  beforeEach(() => {
    scene = document.createElement('div')
    frames = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))
    setViewport(0)
  })

  it('sets the starting progress straight away', () => {
    setViewport(350)
    const stop = startParallaxFallback(scene)
    expect(progress()).toBe('0.5000')
    stop()
  })

  it('tracks scroll over 70% of the viewport height', () => {
    const stop = startParallaxFallback(scene)
    setViewport(175)
    window.dispatchEvent(new Event('scroll'))
    flushFrames()
    expect(progress()).toBe('0.2500')
    stop()
  })

  it('clamps progress between 0 and 1', () => {
    const stop = startParallaxFallback(scene)
    setViewport(5000)
    window.dispatchEvent(new Event('scroll'))
    flushFrames()
    expect(progress()).toBe('1.0000')

    setViewport(-50)
    window.dispatchEvent(new Event('scroll'))
    flushFrames()
    expect(progress()).toBe('0.0000')
    stop()
  })

  it('schedules a single frame for a burst of scroll events', () => {
    const stop = startParallaxFallback(scene)
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    expect(frames).toHaveLength(1)
    flushFrames()
    window.dispatchEvent(new Event('scroll'))
    expect(frames).toHaveLength(1)
    stop()
  })

  it('listens passively, so scrolling is never held up by the handler', () => {
    const listen = vi.spyOn(window, 'addEventListener')
    const stop = startParallaxFallback(scene)
    expect(listen).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })
    stop()
  })

  it('stops listening once cleaned up', () => {
    const stop = startParallaxFallback(scene)
    stop()
    setViewport(500)
    window.dispatchEvent(new Event('scroll'))
    expect(frames).toHaveLength(0)
    expect(progress()).toBe('0.0000')
  })
})
