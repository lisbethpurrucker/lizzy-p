'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from '../_shared/ui'

const CLAMP = { 2: 'line-clamp-2', 3: 'line-clamp-3' } as const

/** Text cut to a few lines, with "more ▼" to open it — the toggle only appears if something is cut. */
export default function Clamp({ lines, className, children }: { lines: 2 | 3; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [cut, setCut] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setCut(el.scrollHeight - el.clientHeight > 2)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="flex flex-col gap-1.5">
      <div ref={ref} className={cx(className, !open && CLAMP[lines])}>
        {children}
      </div>
      {(cut || open) && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="w-fit cursor-pointer border-0 bg-transparent p-0 font-code text-xs font-bold text-primary hover:text-strong pointer-coarse:min-h-8"
        >
          {open ? 'less ▲' : 'more ▼'}
        </button>
      )}
    </div>
  )
}
