import { useEffect, useState, useRef } from 'react'
import { getLenis } from '../lenisInit'

// Hook that provides latest Lenis scroll data (scroll, limit, velocity, progress)
export default function useLenis() {
  const [state, setState] = useState({ scroll: 0, limit: 0, velocity: 0, progress: 0 })
  const rafRef = useRef(null)

  useEffect(() => {
    const lenis = getLenis()
    if (!lenis || !lenis.on) return

    const handler = (data = {}) => {
      // Use rAF to batch state updates for performance
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        setState({
          scroll: data.scroll ?? 0,
          limit: data.limit ?? 0,
          velocity: Math.abs(data.velocity ?? 0),
          progress: data.progress ?? 0,
        })
      })
    }

    lenis.on('scroll', handler)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (lenis.off) lenis.off('scroll', handler)
    }
  }, [])

  return state
}
