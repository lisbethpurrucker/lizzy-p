'use client'

import dynamic from 'next/dynamic'
import { useRef, useState, type ReactNode } from 'react'

// The overlay only loads when someone opens it.
const AskInitia = dynamic(() => import('./AskInitia'), { ssr: false })

/** The hero's "> ask_initia()" button. Keeps the overlay mounted after the first open, so closing it never loses answers. */
export default function AskInitiaButton({ className, children }: { className?: string; children?: ReactNode }) {
  const [opened, setOpened] = useState(false)
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        ref={button}
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setOpened(true)
          setOpen(true)
        }}
      >
        {children ?? (
          <>
            &gt; ask_initia()<span className="cursor-blink">_</span>
          </>
        )}
      </button>
      {opened && (
        <AskInitia
          open={open}
          onClose={() => {
            setOpen(false)
            button.current?.focus()
          }}
        />
      )}
    </>
  )
}
