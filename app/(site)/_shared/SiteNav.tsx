'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ThemeToggle from './ThemeToggle'
import { CALENDLY_URL } from './links'
import { cx } from './ui'
import PixelSmiley from './PixelSmiley'

const LINKS = [
  { href: '/', label: '/work' },
  { href: '/play', label: '/play' },
  { href: '/notes', label: '/notes' },
  { href: '/words', label: '/words' },
  { href: '/about', label: '/about' },
]

const square = 'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-line bg-transparent text-xl text-primary hover:text-strong'

/**
 * Desktop: logo, links, theme and "Book a call" in one row.
 * Phones and small tablets: logo, theme and a MENU button that opens a full-screen menu.
 */
export default function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  // Close on navigation.
  useEffect(() => setOpen(false), [pathname])

  // While open: lock scrolling, close on Esc, keep Tab inside the menu.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLElement>('a[aria-current], a[href]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
        return
      }
      if (e.key !== 'Tab' || !panel.current) return
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>('a[href], button'))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const close = () => window.matchMedia('(min-width: 1024px)').matches && setOpen(false)
    window.addEventListener('resize', close)
    return () => {
      root.style.overflow = before
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', close)
    }
  }, [open])

  return (
    <nav
      aria-label="Main navigation"
      className="flex items-center justify-between gap-4 border-b border-dashed border-line py-6 font-term text-[22px] max-lg:py-4"
    >
      <Link
        href="/"
        className="min-w-0 truncate font-code text-[15px] font-bold text-primary hover:text-primary min-[361px]:text-base min-[421px]:text-lg sm:text-[22px] pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
      >
        <span className="whitespace-nowrap">lisbeth<span className="sr-only"> </span><PixelSmiley className="mx-[0.1em] inline-block h-[0.8em] w-[0.96em] align-[-0.05em]" width={undefined} height={undefined} />purrucker</span>
      </Link>

      {/* Desktop */}
      <div className="flex flex-wrap gap-6 max-lg:hidden">
        {LINKS.map(({ href, label }) => (
          <Link
            key={label}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className="whitespace-nowrap aria-[current=page]:text-strong"
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <ThemeToggle className={cx(square, 'max-[420px]:hidden')} darkIcon={'☀︎'} lightIcon="☾" />
        <a
          href={CALENDLY_URL}
          className="inline-flex min-h-11 items-center whitespace-nowrap bg-accent px-[18px] font-code text-[15px] font-bold text-on-fill hover:text-on-fill max-lg:hidden"
        >
          BOOK A CALL ►
        </a>
        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-primary bg-transparent px-3.5 font-term text-xl text-primary lg:hidden"
        >
          MENU <span aria-hidden="true">≡</span>
        </button>
      </div>

      {/* Phones: full-screen menu */}
      <div
        id="site-menu"
        ref={panel}
        hidden={!open}
        className={cx(
          open ? 'flex' : 'hidden',
          'fixed inset-0 z-[90] flex-col overflow-y-auto bg-ground px-5 pb-8 scanlines sm:px-8 lg:hidden',
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-dashed border-line py-4">
          <span className="min-w-0 truncate font-code text-[15px] font-bold text-primary min-[361px]:text-base min-[421px]:text-lg">lisbeth<span className="sr-only"> </span><PixelSmiley className="mx-[0.1em] inline-block h-[0.8em] w-[0.96em] align-[-0.05em]" width={undefined} height={undefined} />purrucker</span>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              menuButton.current?.focus()
            }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-primary bg-transparent px-3.5 font-term text-xl text-primary"
          >
            CLOSE <span aria-hidden="true">✕</span>
          </button>
        </div>
        <ul className="m-0 flex list-none flex-col p-0 pt-4" aria-label="Pages">
          {LINKS.map(({ href, label }, i) => (
            <li key={label} className="border-b border-dashed border-line">
              <Link
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className="flex items-baseline justify-between gap-4 py-3 font-poster text-[length:clamp(44px,13vw,64px)] leading-none uppercase text-primary hover:text-accent aria-[current=page]:text-accent"
              >
                <span>{label.slice(1)}</span>
                <span className="font-term text-lg text-dim">0{i + 1}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="min-h-8 flex-1" />
        <div className="flex items-stretch gap-3">
          <ThemeToggle className={cx(square, 'h-auto min-h-[52px] w-[52px] min-[421px]:hidden')} darkIcon={'☀︎'} lightIcon="☾" />
        <a
          href={CALENDLY_URL}
          className="inline-flex min-h-[52px] min-w-0 flex-1 items-center justify-center bg-accent px-4 font-code text-base font-bold whitespace-nowrap max-[380px]:text-[15px] text-on-fill hover:text-on-fill"
        >
          Book an intro call ►
        </a>
        </div>
      </div>
    </nav>
  )
}
