'use client'

import { useEffect, useRef, useState } from 'react'
import { cx } from '../_shared/ui'

const COMMAND = 'cat human_experience.txt'
const START_MS = 500
const COMMAND_CHAR_MS = 38
const CHAR_MS = 46
const LINE_PAUSE_MS = 420

/**
 * A small terminal that types out a poem: first the command, then each line,
 * letter by letter, ending on a fresh prompt with a blinking cursor. The full
 * text is laid out invisibly from the start, so nothing shifts while it types.
 * Starts when it scrolls into view; reduced motion (or no JavaScript) shows it all.
 */
export default function TerminalPoem({ lines, className }: { lines: string[]; className?: string }) {
  const parts = [COMMAND, ...lines]
  const total = parts.reduce((n, p) => n + p.length, 0)
  const [typed, setTyped] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(total)
      return
    }
    let timer: ReturnType<typeof setTimeout>
    let i = 0
    // Character offsets where each line ends, for the pause between lines.
    const ends = parts.reduce<number[]>((acc, p) => [...acc, (acc.at(-1) ?? 0) + p.length], [])
    const step = () => {
      i++
      setTyped(i)
      if (i >= total) return
      const pause = ends.includes(i) ? LINE_PAUSE_MS : i < COMMAND.length ? COMMAND_CHAR_MS : CHAR_MS
      timer = setTimeout(step, pause + (Math.random() - 0.5) * 24)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        timer = setTimeout(step, START_MS)
      },
      { threshold: 0.4 },
    )
    if (root.current) io.observe(root.current)
    return () => {
      io.disconnect()
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total])

  const done = typed >= total
  // Which line the cursor is on, and how much of each line is visible.
  let left = typed
  const shown = parts.map((p) => {
    const n = Math.max(0, Math.min(p.length, left))
    left -= p.length
    return n
  })
  const active = done ? -1 : shown.findIndex((n, i) => n < parts[i].length)
  // Takes no space (negative margin), so it never pushes the rest of the line.
  const cursor = <span aria-hidden="true" className="relative z-[1] -mr-[0.6em] inline-block h-[1.05em] w-[0.6em] translate-y-[0.18em] bg-accent" />

  return (
    <div ref={root} className={cx('flex flex-col border border-primary bg-panel', className)}>
      {/* Without JavaScript the typed-out parts stay hidden, so show everything. */}
      <noscript dangerouslySetInnerHTML={{ __html: '<style>[data-untyped]{visibility:visible!important}</style>' }} />
      <div className="flex justify-between gap-3 border-b border-dashed border-line px-3 py-2 font-term text-lg">
        <span className="text-muted">~/play — tty1</span>
        <span className="text-accent">● {done ? 'IDLE' : 'TYPING'}</span>
      </div>
      <div className="flex flex-col gap-1.5 px-4 py-4 font-code text-[15px] leading-[1.6] max-sm:px-3 max-sm:text-sm">
        <p className="m-0 text-dim">
          <span className="text-accent">$ </span>
          <Typed text={COMMAND} n={shown[0]} cursor={active === 0 && cursor} />
        </p>
        <blockquote className="m-0 flex flex-col gap-1 pt-1 text-strong">
          <span className="sr-only">{lines.join(' / ')}</span>
          {lines.map((line, i) => (
            <span key={line} aria-hidden="true">
              <Typed text={line} n={shown[i + 1]} cursor={active === i + 1 && cursor} />
            </span>
          ))}
        </blockquote>
        <p className="m-0 pt-1 text-dim" aria-hidden="true">
          <span className={cx('text-accent', !done && 'invisible')}>$ </span>
          {done && <span className="cursor-blink">{cursor}</span>}
        </p>
      </div>
    </div>
  )
}

/** The first n characters, with the rest laid out invisibly so the line keeps its width. */
function Typed({ text, n, cursor }: { text: string; n: number; cursor: React.ReactNode }) {
  return (
    <>
      {text.slice(0, n)}
      {cursor}
      <span data-untyped="" className="invisible">{text.slice(n)}</span>
    </>
  )
}
