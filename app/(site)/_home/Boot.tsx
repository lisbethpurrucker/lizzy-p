'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Plays a "system boot" once the children scroll into view: every element with the
 * boot-line class appears in turn (order from its --i). Without JavaScript or with
 * reduced motion, everything is simply shown.
 */
export default function Boot({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'wait' | 'go'>('idle')

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setState('wait')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState('go')
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} data-boot={state} className={className}>
      {children}
    </div>
  )
}
