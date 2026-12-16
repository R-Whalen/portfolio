'use client'

import { useEffect } from 'react'

// Lets the scene's CSS pause its ambient loops while it is off screen. Absent until hydration, which reads as visible.
export function SceneVisibility() {
  useEffect(() => {
    const scene = document.querySelector<HTMLElement>('[data-scene]')
    if (!scene) return

    const observer = new IntersectionObserver(([entry]) => {
      scene.dataset.sceneVisible = String(entry.isIntersecting)
    })
    observer.observe(scene)
    return () => observer.disconnect()
  }, [])

  return null
}
