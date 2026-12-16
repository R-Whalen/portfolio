// Keep in step with $parallax-range in Scene.module.scss.
const PARALLAX_RANGE = 0.7

export function startParallaxFallback(scene: HTMLElement) {
  let ticking = false
  const update = () => {
    ticking = false
    const progress = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * PARALLAX_RANGE)))
    scene.style.setProperty('--scroll-p', progress.toFixed(4))
  }
  const onScroll = () => {
    if (!ticking) {
      ticking = true
      requestAnimationFrame(update)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  update()
  return () => window.removeEventListener('scroll', onScroll)
}
