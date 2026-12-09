'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from '../_shared/ui'

const ARRIVE = 'circuit-arrive'

/** Wraps a circuit: every time a signal reaches the end of its trace, tell the keys. */
export function SignalSource({ className, children }: { className?: string; children: ReactNode }) {
  const last = useRef(0)
  return (
    <div
      className={className}
      onAnimationIteration={(ev) => {
        if (ev.animationName !== 'circuit-signal') return
        // Traces in the same phase arrive together; count them as one signal.
        if (ev.timeStamp - last.current < 200) return
        last.current = ev.timeStamp
        window.dispatchEvent(new Event(ARRIVE))
      }}
    >
      {children}
    </div>
  )
}

const key = [
  'inline-flex h-[120px] min-w-[120px] items-center justify-center border-2 px-6 font-term text-[54px] leading-none',
  'transition-[translate,box-shadow,filter] duration-[120ms] ease-out motion-reduce:transition-none',
  'hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 active:shadow-none',
  'max-sm:h-24 max-sm:min-w-24 max-sm:px-[18px] max-sm:text-[44px]',
].join(' ')
const keyPlain = 'border-primary bg-panel key-dots text-primary shadow-[8px_8px_0_var(--site-primary)] hover:shadow-[4px_4px_0_var(--site-primary)]'
const keyAccent = 'border-accent bg-accent text-on-fill shadow-[8px_8px_0_var(--site-primary)] hover:shadow-[4px_4px_0_var(--site-primary)]'
const keyPrimary = 'border-primary bg-primary text-on-fill shadow-[8px_8px_0_var(--site-accent)] hover:shadow-[4px_4px_0_var(--site-accent)]'
// A lit key is pressed in and glows, as if the signal pressed it.
const keyLit = 'translate-x-1 translate-y-1 brightness-125 drop-shadow-[0_0_14px_var(--site-accent)]'

/** "ready to begin ☺" keys; each arriving circuit signal lights the next one for a moment. */
export default function ReadyKeys({ smiley }: { smiley: ReactNode }) {
  const [lit, setLit] = useState(-1)

  useEffect(() => {
    let next = 0
    let off: ReturnType<typeof setTimeout>
    const onArrive = () => {
      setLit(next)
      next = (next + 1) % 4
      clearTimeout(off)
      off = setTimeout(() => setLit(-1), 380)
    }
    window.addEventListener(ARRIVE, onArrive)
    return () => {
      window.removeEventListener(ARRIVE, onArrive)
      clearTimeout(off)
    }
  }, [])

  const keys: [ReactNode, string][] = [
    ['ready', keyPlain],
    ['to', keyAccent],
    ['begin', keyPlain],
    [smiley, keyPrimary],
  ]
  return (
    <h2 className="mt-4 mb-2 flex flex-wrap justify-center gap-[18px] font-normal" aria-label="Ready to begin?">
      {keys.map(([content, style], i) => (
        <span key={i} className={cx(key, style, lit === i && keyLit)} aria-hidden="true">
          {content}
        </span>
      ))}
    </h2>
  )
}
