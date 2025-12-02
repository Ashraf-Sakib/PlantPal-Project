import React from 'react'
import useLenis from '../../hooks/useLenis'

export default function ScrollProgress() {
  const { progress = 0 } = useLenis()

  const pct = Math.min(100, Math.max(0, Math.round((progress || 0) * 100)))

  return (
    <div className="fixed top-4 right-4 z-50 w-40 md:w-56">
      <div className="h-2 bg-white/40 rounded-full overflow-hidden shadow">
        <div className="h-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="text-xs text-white/90 text-right mt-1">{pct}%</div>
    </div>
  )
}
