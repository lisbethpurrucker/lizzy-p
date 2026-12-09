'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'

/*
 * CRT "channel switch" between the main pages (a nod to Studio Pilz): the screen
 * collapses to a bright horizontal line, the line shrinks to a dot, the page
 * changes, then it all opens up again. Skipped for reduced motion.
 */

const CHANNELS = ['/', '/play', '/film', '/notes', '/words', '/about']
const isChannel = (path: string) => CHANNELS.includes(path) || path.startsWith('/work/')

const EASE_IN = 'cubic-bezier(0.55, 0, 1, 0.45)'
const EASE_OUT = 'cubic-bezier(0, 0.55, 0.45, 1)'

export default function CrtTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const root = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const pending = useRef<{ to: string; arrived: () => void } | null>(null)
  const busy = useRef(false)
  const prevPath = useRef(pathname)

  // Intercept clicks on links between channels, before next/link handles them.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

    const onClick = (ev: MouseEvent) => {
      if (reduce.matches || ev.defaultPrevented || ev.button !== 0) return
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
      const a = (ev.target as Element | null)?.closest?.('a')
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.hash) return
      const from = location.pathname
      if (url.pathname === from || !isChannel(from) || !isChannel(url.pathname)) return

      ev.preventDefault()
      ev.stopPropagation() // keep next/link from navigating straight away
      if (busy.current) return
      busy.current = true
      void switchChannel(url.pathname + url.search)
    }

    const switchChannel = async (to: string) => {
      await close()
      const arrived = new Promise<void>((resolve) => {
        pending.current = { to: to.split('?')[0], arrived: resolve }
      })
      router.push(to)
      // Open again once the new page is in, or after 2.5 s whatever happens.
      await Promise.race([arrived, new Promise((r) => setTimeout(r, 2500))])
      pending.current = null
      await open()
      busy.current = false
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  // Our own switches: tell the waiting transition the new page has rendered.
  // Back/forward between channels: play just the opening half.
  useEffect(() => {
    const from = prevPath.current
    prevPath.current = pathname
    if (from === pathname) return
    const p = pending.current
    if (p) {
      if (p.to === pathname) requestAnimationFrame(() => p.arrived())
      return
    }
    if (busy.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (isChannel(from) && isChannel(pathname)) {
      busy.current = true
      setInstant('closed')
      void open().then(() => (busy.current = false))
    }
  }, [pathname])

  function setInstant(state: 'closed' | 'open') {
    const [r, t, b, l] = [root.current!, top.current!, bottom.current!, line.current!]
    const closed = state === 'closed'
    r.style.visibility = closed ? 'visible' : 'hidden'
    t.style.transform = b.style.transform = `scaleY(${closed ? 1 : 0})`
    l.style.transform = closed ? 'scaleX(0)' : 'scaleX(1)'
    l.style.opacity = closed ? '1' : '0'
  }

  async function close() {
    const [r, t, b, l] = [root.current!, top.current!, bottom.current!, line.current!]
    r.style.visibility = 'visible'
    const panels = { duration: 260, easing: EASE_IN, fill: 'forwards' } as const
    await Promise.all([
      t.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], panels).finished,
      b.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], panels).finished,
      l.animate(
        [
          { opacity: 0, transform: 'scaleX(1)' },
          { opacity: 1, transform: 'scaleX(1)', offset: 0.6 },
          { opacity: 1, transform: 'scaleX(1)' },
        ],
        panels,
      ).finished,
    ])
    await l.animate(
      [
        { transform: 'scaleX(1)', opacity: 1 },
        { transform: 'scaleX(0.004)', opacity: 1, offset: 0.85 },
        { transform: 'scaleX(0)', opacity: 0.6 },
      ],
      { duration: 170, easing: EASE_IN, fill: 'forwards' },
    ).finished
    settle()
    setInstant('closed')
  }

  async function open() {
    const [t, b, l] = [top.current!, bottom.current!, line.current!]
    await l.animate(
      [
        { transform: 'scaleX(0)', opacity: 1 },
        { transform: 'scaleX(1)', opacity: 1 },
      ],
      { duration: 150, easing: EASE_OUT, fill: 'forwards' },
    ).finished
    const panels = { duration: 300, easing: EASE_OUT, fill: 'forwards' } as const
    await Promise.all([
      t.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], panels).finished,
      b.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], panels).finished,
      l.animate([{ opacity: 1 }, { opacity: 0 }], panels).finished,
    ])
    settle()
    setInstant('open')
  }

  /** Drop finished animations so the inline styles take over again. */
  function settle() {
    for (const el of [top.current, bottom.current, line.current]) el?.getAnimations().forEach((a) => a.cancel())
  }

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] invisible">
      <div ref={top} className="absolute inset-x-0 top-0 h-1/2 origin-top bg-[#050505]" style={{ transform: 'scaleY(0)' }} />
      <div ref={bottom} className="absolute inset-x-0 bottom-0 h-1/2 origin-bottom bg-[#050505]" style={{ transform: 'scaleY(0)' }} />
      <div
        ref={line}
        className="absolute inset-x-0 top-[calc(50%-1.5px)] h-[3px] bg-white shadow-[0_0_12px_3px_var(--site-primary),0_0_40px_8px_var(--site-accent)]"
        style={{ opacity: 0 }}
      />
    </div>
  )
}
