import Lenis from '@studio-freight/lenis'

// Initializes Lenis for smooth scrolling and starts the RAF loop.
// Exported so we can start Lenis once when the app boots.
export function startLenis() {
  if (typeof window === 'undefined') return null
  // Prevent double initialization (e.g., HMR)
  if (window.__lenis) return window.__lenis

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
  })

  function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
  }

  requestAnimationFrame(raf)
  window.__lenis = lenis
  return lenis
}

export function getLenis() {
  return typeof window === 'undefined' ? null : window.__lenis || null
}
