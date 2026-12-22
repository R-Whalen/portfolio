import { act, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockIntersectionObserver } from '@/test/browser-mocks'
import { SceneVisibility } from './SceneVisibility'

function addScene() {
  const scene = document.createElement('div')
  scene.setAttribute('data-scene', '')
  document.body.append(scene)
  return scene
}

describe('SceneVisibility', () => {
  it('renders nothing of its own', () => {
    const { container } = render(<SceneVisibility />)
    expect(container).toBeEmptyDOMElement()
  })

  it('mirrors whether the scene is on screen into data-scene-visible', () => {
    const { instances } = mockIntersectionObserver()
    const scene = addScene()
    render(<SceneVisibility />)

    expect(instances[0].observed).toEqual([scene])
    act(() => instances[0].trigger([{ target: scene, isIntersecting: false }]))
    expect(scene.dataset.sceneVisible).toBe('false')
    act(() => instances[0].trigger([{ target: scene, isIntersecting: true }]))
    expect(scene.dataset.sceneVisible).toBe('true')
  })

  it('leaves the scene alone when there is none, such as on another page', () => {
    const { instances } = mockIntersectionObserver()
    render(<SceneVisibility />)
    expect(instances).toHaveLength(0)
  })

  it('disconnects its observer on unmount', () => {
    const { instances } = mockIntersectionObserver()
    addScene()
    const { unmount } = render(<SceneVisibility />)
    unmount()
    expect(instances[0].disconnected).toBe(true)
  })
})
