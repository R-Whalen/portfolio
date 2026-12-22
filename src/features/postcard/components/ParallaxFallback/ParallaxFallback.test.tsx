import { render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockMatchMedia } from '@/test/browser-mocks'
import { ParallaxFallback } from './ParallaxFallback'

const startParallaxFallback = vi.hoisted(() => vi.fn())
vi.mock('../../lib/parallax', () => ({ startParallaxFallback }))

const REDUCED = '(prefers-reduced-motion: reduce)'

function setup({ native = false, reduced = false, scene = true } = {}) {
  vi.stubGlobal('CSS', { supports: (declaration: string) => native && declaration.startsWith('animation-timeline') })
  mockMatchMedia({ [REDUCED]: reduced })
  if (scene) {
    const element = document.createElement('div')
    element.setAttribute('data-scene', '')
    document.body.append(element)
    return element
  }
}

beforeEach(() => {
  startParallaxFallback.mockReturnValue(vi.fn())
})

describe('ParallaxFallback', () => {
  it('drives the scene by script when the browser has no scroll timelines', async () => {
    const scene = setup()
    render(<ParallaxFallback />)
    await waitFor(() => expect(startParallaxFallback).toHaveBeenCalledWith(scene))
  })

  it('does nothing when scroll timelines are native', async () => {
    setup({ native: true })
    render(<ParallaxFallback />)
    await Promise.resolve()
    expect(startParallaxFallback).not.toHaveBeenCalled()
  })

  it('does nothing under reduced motion', async () => {
    setup({ reduced: true })
    render(<ParallaxFallback />)
    await Promise.resolve()
    expect(startParallaxFallback).not.toHaveBeenCalled()
  })

  it('does nothing when there is no scene on the page', async () => {
    setup({ scene: false })
    render(<ParallaxFallback />)
    await Promise.resolve()
    expect(startParallaxFallback).not.toHaveBeenCalled()
  })

  it('stops the script on unmount', async () => {
    const stop = vi.fn()
    startParallaxFallback.mockReturnValue(stop)
    setup()
    const { unmount } = render(<ParallaxFallback />)
    await waitFor(() => expect(startParallaxFallback).toHaveBeenCalled())
    unmount()
    expect(stop).toHaveBeenCalledTimes(1)
  })

  it('never starts if it unmounts before the module has loaded', async () => {
    setup()
    const { unmount } = render(<ParallaxFallback />)
    unmount()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(startParallaxFallback).not.toHaveBeenCalled()
  })
})
