import React, { useEffect, useRef, useState } from 'react'
import { getLenis } from '../../lenisInit'
import gallery1 from '../../assets/gallery-1.svg'
import gallery2 from '../../assets/gallery-2.svg'
import gallery3 from '../../assets/gallery-3.svg'

function clamp(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v))
}

export default function ScrubGallery() {
  const containerRef = useRef(null)
  const [localProgress, setLocalProgress] = useState(0)

  useEffect(() => {
    const lenis = getLenis()
    if (!lenis) return

    let rect = null
    const updateRect = () => {
      if (!containerRef.current) return
      rect = containerRef.current.getBoundingClientRect()
      // convert to document positions
      rect.topDoc = window.scrollY + rect.top
    }

    updateRect()
    window.addEventListener('resize', updateRect)

    const handler = ({ scroll = 0 } = {}) => {
      if (!rect) updateRect()
      if (!rect) return

      // define start when section top hits top of viewport and end when section bottom leaves
      const start = rect.topDoc - window.innerHeight * 0.2
      const end = rect.topDoc + rect.height - window.innerHeight * 0.2
      const p = clamp((scroll - start) / (end - start), 0, 1)
      setLocalProgress(p)
    }

    lenis.on('scroll', handler)
    // also call once to set initial
    handler({ scroll: window.scrollY })

    return () => {
      window.removeEventListener('resize', updateRect)
      if (lenis.off) lenis.off('scroll', handler)
    }
  }, [])

  // Use localProgress (0..1) to animate three panels
  const p = localProgress
  // offsets for translation
  const x1 = (-50 + p * 50).toFixed(2) // -50% -> 0
  const x2 = (100 - p * 100).toFixed(2) // 100% -> 0
  const x3 = (200 - p * 200).toFixed(2) // 200% -> 0

  return (
    <section ref={containerRef} className="relative w-full py-40 bg-white">
      <div className="sticky top-16 h-[60vh] flex items-center">
        <div className="container mx-auto px-6 lg:px-20 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <h2 className="text-4xl font-extrabold text-gray-200/60 tracking-tight">Explore PlantPal</h2>
          </div>

          <div className="relative h-full flex items-center">
            <div className="w-full flex gap-8 items-center">
              <div className="flex-shrink-0 w-1/3 transform transition-transform duration-300" style={{ transform: `translateX(${x1}%) scale(${1 - (0.08 * (1 - p))})`, opacity: 0.9 }}>
                <div className="card p-4 flex items-center justify-center h-64">
                  <img src={gallery1} alt="g1" className="max-h-full" />
                </div>
              </div>

              <div className="flex-shrink-0 w-1/3 transform transition-transform duration-300" style={{ transform: `translateX(${x2}%) scale(${1 + (0.06 * p)})`, opacity: 1 }}>
                <div className="card p-6 flex items-center justify-center h-80">
                  <img src={gallery2} alt="g2" className="max-h-full" />
                </div>
              </div>

              <div className="flex-shrink-0 w-1/3 transform transition-transform duration-300" style={{ transform: `translateX(${x3}%) scale(${1 - (0.04 * p)})`, opacity: 0.95 }}>
                <div className="card p-4 flex items-center justify-center h-64">
                  <img src={gallery3} alt="g3" className="max-h-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
