'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'

/*
 * Page transition between the main pages: "pixel sort", after the glitch-art technique.
 *
 * Out: the page breaks into chunky pixels and is cut into horizontal bands of random
 * heights. In every row the pixels slide together, sorted from dark to light, then each
 * band streaks off sideways (left or right), smearing as it goes.
 * In: the new page's bands streak in from the other side as sorted runs, then un-sort
 * into the real layout, and the real page fades in underneath. Skipped for reduced motion.
 *
 * The pixels come from a snapshot of the viewport: text (word by word, in its own font
 * and colour), backgrounds, borders, dither patterns, images and canvases are painted
 * onto an offscreen canvas, which is then sampled on a coarse grid.
 */

const PAGES = ['/', '/play', '/notes', '/words', '/about']
const isPage = (path: string) => PAGES.includes(path) || path.startsWith('/work/')

const MAX_PARTICLES = 40000
const MAX_WORDS = 5000

/** Pixel size in CSS px (each drawn 1px smaller, for a gap between pixels). */
const CELL = 5
/** A row's pixels slide into sorted order in this long… */
const SORT_MS = 260
/** …then the band streaks off the screen in this long. */
const SLIDE_MS = 300
/** Bands start at different moments within this window, so the screen tears unevenly. */
const BAND_STAGGER = 260
/** Band heights, in rows of pixels. */
const BAND_MIN = 1
const BAND_MAX = 7
/** Longest smear behind a moving pixel, in CSS px. */
const STREAK = 56
/** The new page starts streaking in once the old one is this far through (0..1). */
const IN_AFTER = 0.75
const FADE_MS = 200
const ARRIVE_TIMEOUT = 2500

type Snapshot = { x: Float32Array; y: Float32Array; c: Uint32Array; n: number }

export default function PageTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const canvas = useRef<HTMLCanvasElement>(null)
  const pending = useRef<{ to: string; arrived: () => void } | null>(null)
  const busy = useRef(false)
  const prevPath = useRef(pathname)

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
      if (url.pathname === from || !isPage(from) || !isPage(url.pathname)) return

      ev.preventDefault()
      ev.stopPropagation() // keep next/link from navigating straight away
      if (busy.current) return
      busy.current = true
      void transition(url.pathname + url.search).finally(() => (busy.current = false))
    }

    const transition = async (to: string) => {
      const el = canvas.current!
      const stage = new Stage(el)
      stage.out(snapshot(el, CELL))
      stage.show()

      const arrived = new Promise<void>((resolve) => {
        pending.current = { to: to.split('?')[0], arrived: resolve }
      })
      router.push(to)
      await Promise.race([arrived, wait(ARRIVE_TIMEOUT)])
      pending.current = null
      await settled()
      await stage.until(IN_AFTER)
      stage.in(snapshot(el, CELL))
      await stage.done()
      await stage.fadeOut()
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  // Our own switches: tell the waiting transition the new page has rendered.
  // Back/forward between pages: just let the new page streak in.
  useEffect(() => {
    const from = prevPath.current
    prevPath.current = pathname
    if (from === pathname) return
    const p = pending.current
    if (p) {
      if (p.to === pathname) p.arrived()
      return
    }
    if (busy.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!isPage(from) || !isPage(pathname)) return
    busy.current = true
    const el = canvas.current!
    const stage = new Stage(el)
    stage.show()
    void settled()
      .then(async () => {
        stage.in(snapshot(el, CELL))
        await stage.done()
        await stage.fadeOut()
      })
      .finally(() => (busy.current = false))
  }, [pathname])

  return (
    <canvas
      ref={canvas}
      data-page-transition=""
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] hidden h-full w-full [image-rendering:pixelated]"
    />
  )
}

/* ── Animation ─────────────────────────────────────────────────────────────── */

/** A snapshot prepared for sorting: each pixel's sorted x, its band's start delay and direction. */
type Sorted = Snapshot & { sx: Float32Array; delay: Float32Array; dir: Int8Array; start: number }

class Stage {
  private ctx: CanvasRenderingContext2D
  private img: ImageData
  private buf: Uint32Array
  private ground: number
  private w: number
  private h: number
  private t0 = performance.now()
  private raf = 0
  private leaving: Sorted | null = null
  private entering: Sorted | null = null
  private finished: (() => void) | null = null

  constructor(private el: HTMLCanvasElement) {
    this.w = window.innerWidth
    this.h = window.innerHeight
    el.width = this.w
    el.height = this.h
    this.ctx = el.getContext('2d')!
    this.img = this.ctx.createImageData(this.w, this.h)
    this.buf = new Uint32Array(this.img.data.buffer)
    this.ground = toPixel(groundColor())
  }

  show() {
    this.el.style.opacity = '1'
    this.el.style.display = 'block'
    this.frame()
  }

  out(s: Snapshot) {
    this.leaving = { ...prepare(s, this.h, 1), start: this.now() }
  }

  /** The new page comes in from the opposite side to where the old one left. */
  in(s: Snapshot) {
    this.entering = { ...prepare(s, this.h, -1), start: this.now() }
  }

  /** Resolves once the old page is `share` (0..1) of the way through leaving. */
  until(share: number) {
    const total = SORT_MS + SLIDE_MS + BAND_STAGGER
    const left = (this.leaving?.start ?? this.now()) + total * share - this.now()
    return left > 0 ? wait(left) : Promise.resolve()
  }

  done() {
    return new Promise<void>((resolve) => (this.finished = resolve))
  }

  async fadeOut() {
    await this.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: 'ease-out' }).finished
    cancelAnimationFrame(this.raf)
    this.el.style.display = 'none'
  }

  private now() {
    return performance.now() - this.t0
  }

  private frame = () => {
    const t = this.now()
    const { buf, w, h } = this
    const size = CELL - 1
    buf.fill(this.ground)

    /** A pixel plus a smear of `streak` px trailing behind it (dir: which way it's moving). */
    const plot = (px: number, py: number, color: number, streak: number, dir: number) => {
      let x0 = px | 0
      let x1 = x0 + size
      if (streak > 0) {
        if (dir > 0) x0 -= streak | 0
        else x1 += streak | 0
      }
      const y0 = py | 0
      if (x0 >= w || x1 <= 0 || y0 >= h || y0 + size <= 0) return
      const xa = Math.max(0, x0)
      const xb = Math.min(w, x1)
      for (let dy = 0; dy < size; dy++) {
        const y = y0 + dy
        if (y < 0 || y >= h) continue
        buf.fill(color, y * w + xa, y * w + xb)
      }
    }

    const off = w + STREAK + 40 // far enough to be gone

    const L = this.leaving
    if (L) {
      let left = false
      for (let i = 0; i < L.n; i++) {
        const local = t - L.start - L.delay[i]
        if (local <= 0) {
          plot(L.x[i], L.y[i], L.c[i], 0, 1)
          left = true
          continue
        }
        const a = easeInOut(Math.min(1, local / SORT_MS))
        const b = Math.max(0, Math.min(1, (local - SORT_MS) / SLIDE_MS))
        if (b >= 1) continue
        left = true
        const x = L.x[i] + (L.sx[i] - L.x[i]) * a + L.dir[i] * off * b * b
        plot(x, L.y[i], L.c[i], STREAK * Math.min(1, b * 3), L.dir[i])
      }
      if (!left) this.leaving = null
    }

    let enteringLeft = false
    const E = this.entering
    if (E) {
      for (let i = 0; i < E.n; i++) {
        const local = t - E.start - E.delay[i]
        if (local <= 0) {
          enteringLeft = true
          continue
        }
        const b = Math.min(1, local / SLIDE_MS)
        const a = easeInOut(Math.max(0, Math.min(1, (local - SLIDE_MS) / SORT_MS)))
        if (a < 1) enteringLeft = true
        const inv = 1 - b
        // Comes in from the far side (moving towards -dir), slowing down as it arrives.
        const x = E.sx[i] + (E.x[i] - E.sx[i]) * a - E.dir[i] * off * inv * inv
        plot(x, E.y[i], E.c[i], STREAK * Math.min(1, inv * 3), -E.dir[i])
      }
    }

    this.ctx.putImageData(this.img, 0, 0)

    if (E && !enteringLeft && this.finished) {
      this.finished()
      this.finished = null
    }
    this.raf = requestAnimationFrame(this.frame)
  }
}

/**
 * Cut the snapshot into bands of random heights, each with its own start time and
 * direction, and work out where every pixel goes when its row is sorted dark to light.
 * `flip` reverses the directions (the new page comes in from where the old one left).
 */
function prepare(s: Snapshot, h: number, flip: 1 | -1) {
  const rows = Math.ceil(h / CELL) + 1
  const bandDelay = new Float32Array(rows)
  const bandDir = new Int8Array(rows)
  for (let r = 0; r < rows; ) {
    const size = BAND_MIN + Math.floor(Math.random() * (BAND_MAX - BAND_MIN + 1))
    const delay = Math.random() * BAND_STAGGER
    const dir = (Math.random() < 0.5 ? -1 : 1) * flip
    for (let k = 0; k < size && r < rows; k++, r++) {
      bandDelay[r] = delay
      bandDir[r] = dir
    }
  }

  // Group pixels by row, then sort each row by brightness, packed from its leftmost pixel.
  const byRow = new Map<number, number[]>()
  for (let i = 0; i < s.n; i++) {
    const r = Math.round(s.y[i] / CELL)
    const list = byRow.get(r)
    if (list) list.push(i)
    else byRow.set(r, [i])
  }
  const sx = new Float32Array(s.n)
  const delay = new Float32Array(s.n)
  const dir = new Int8Array(s.n)
  for (const [r, list] of byRow) {
    let minX = Infinity
    for (const i of list) minX = Math.min(minX, s.x[i])
    list.sort((a, b) => luma(s.c[a]) - luma(s.c[b]) || s.x[a] - s.x[b])
    list.forEach((i, rank) => {
      sx[i] = minX + rank * CELL
      delay[i] = bandDelay[Math.min(rows - 1, Math.max(0, r))]
      dir[i] = bandDir[Math.min(rows - 1, Math.max(0, r))]
    })
  }
  return { ...s, sx, delay, dir }
}

/** Brightness of a packed pixel (little-endian ABGR). */
const luma = (c: number) => (c & 0xff) * 0.299 + ((c >>> 8) & 0xff) * 0.587 + ((c >>> 16) & 0xff) * 0.114

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

/* ── Snapshot ──────────────────────────────────────────────────────────────── */

/** Paint what's in the viewport onto a canvas, then turn every inked grid cell into a pixel. */
function snapshot(overlay: HTMLCanvasElement, cell: number): Snapshot {
  const w = window.innerWidth
  const h = window.innerHeight
  const off = document.createElement('canvas')
  off.width = w
  off.height = h
  const ctx = off.getContext('2d', { willReadFrequently: true })!
  const shell = (document.querySelector('[data-site-shell]') as HTMLElement | null) ?? document.body
  const ground = groundColor()
  const primary = getComputedStyle(shell).getPropertyValue('--site-primary').trim() || '#2b3cff'
  ctx.fillStyle = ground
  ctx.fillRect(0, 0, w, h)

  const inView = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < h && r.left < w
  const visible = (el: Element) =>
    typeof el.checkVisibility === 'function' ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true

  // Boxes: backgrounds, dither patterns, images and canvases, borders, in paint order.
  const boxes = document.createTreeWalker(shell, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n === overlay || n instanceof SVGElement ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  for (let n = boxes.nextNode() as HTMLElement | null; n; n = boxes.nextNode() as HTMLElement | null) {
    const r = n.getBoundingClientRect()
    if (!inView(r) || !visible(n)) continue
    const cs = getComputedStyle(n)

    if (cs.backgroundColor && cs.backgroundColor !== 'transparent' && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      ctx.fillStyle = cs.backgroundColor
      ctx.fillRect(r.left, r.top, r.width, r.height)
    }
    if (/\bdither-\d\b/.test(n.className)) stipple(ctx, r, cell, primary)

    if (n instanceof HTMLCanvasElement) {
      try {
        ctx.drawImage(n, r.left, r.top, r.width, r.height)
      } catch {
        /* nothing to copy */
      }
    } else if (n instanceof HTMLImageElement) {
      // Cross-origin images would block reading the canvas back: show those as a dither instead.
      if (n.complete && n.naturalWidth && new URL(n.currentSrc || n.src, location.href).origin === location.origin) {
        ctx.drawImage(n, r.left, r.top, r.width, r.height)
      } else stipple(ctx, r, cell, primary)
    } else if (n instanceof HTMLVideoElement) {
      stipple(ctx, r, cell, primary)
    }

    const side = (width: string, style: string, color: string, x: number, y: number, bw: number, bh: number) => {
      const px = parseFloat(width)
      if (!px || style === 'none' || style === 'hidden') return
      ctx.fillStyle = color
      ctx.fillRect(x, y, bw || px, bh || px)
    }
    side(cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor, r.left, r.top, r.width, 0)
    side(cs.borderBottomWidth, cs.borderBottomStyle, cs.borderBottomColor, r.left, r.bottom - parseFloat(cs.borderBottomWidth), r.width, 0)
    side(cs.borderLeftWidth, cs.borderLeftStyle, cs.borderLeftColor, r.left, r.top, 0, r.height)
    side(cs.borderRightWidth, cs.borderRightStyle, cs.borderRightColor, r.right - parseFloat(cs.borderRightWidth), r.top, 0, r.height)
  }

  // Text, word by word, stretched to the width the browser gave each word.
  const texts = document.createTreeWalker(shell, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let words = 0
  for (let t = texts.nextNode() as Text | null; t && words < MAX_WORDS; t = texts.nextNode() as Text | null) {
    const parent = t.parentElement
    if (!parent || !t.data.trim() || parent.closest('svg') || overlay.contains(parent)) continue
    const pr = parent.getBoundingClientRect()
    if (!inView(pr) || !visible(parent)) continue
    const cs = getComputedStyle(parent)
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    ctx.fillStyle = cs.color
    ctx.textBaseline = 'alphabetic'
    for (const m of t.data.matchAll(/\S+/g)) {
      if (++words > MAX_WORDS) break
      range.setStart(t, m.index)
      range.setEnd(t, m.index + m[0].length)
      const r = range.getClientRects()[0]
      if (!r || !inView(r)) continue
      const word = transform(m[0], cs.textTransform)
      const mt = ctx.measureText(word)
      if (!mt.width) continue
      const asc = mt.fontBoundingBoxAscent ?? mt.actualBoundingBoxAscent
      const desc = mt.fontBoundingBoxDescent ?? mt.actualBoundingBoxDescent
      ctx.save()
      ctx.translate(r.left, r.top + (r.height + asc - desc) / 2)
      ctx.scale(r.width / mt.width, 1)
      ctx.fillText(word, 0, 0)
      ctx.restore()
    }
  }

  // Sample: a cell becomes a pixel if anything in it differs clearly from the page colour.
  const data = ctx.getImageData(0, 0, w, h).data
  const g = toRgb(ground)
  const xs: number[] = []
  const ys: number[] = []
  const cs: number[] = []
  for (let cy = 0; cy < h; cy += cell) {
    for (let cx = 0; cx < w; cx += cell) {
      scan: for (let y = cy; y < Math.min(cy + cell, h); y++) {
        for (let x = cx; x < Math.min(cx + cell, w); x++) {
          const i = (y * w + x) * 4
          if (Math.abs(data[i] - g[0]) + Math.abs(data[i + 1] - g[1]) + Math.abs(data[i + 2] - g[2]) > 48) {
            xs.push(cx)
            ys.push(cy)
            cs.push(pack(data[i], data[i + 1], data[i + 2]))
            break scan
          }
        }
      }
    }
  }

  // Too many? Keep a random subset.
  let n = xs.length
  if (n > MAX_PARTICLES) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const j = i + Math.floor(Math.random() * (n - i))
      ;[xs[i], xs[j]] = [xs[j], xs[i]]
      ;[ys[i], ys[j]] = [ys[j], ys[i]]
      ;[cs[i], cs[j]] = [cs[j], cs[i]]
    }
    n = MAX_PARTICLES
  }
  return { x: Float32Array.from(xs.slice(0, n)), y: Float32Array.from(ys.slice(0, n)), c: Uint32Array.from(cs.slice(0, n)), n }
}

/** A dot pattern standing in for dithered placeholders, photos and video. */
function stipple(ctx: CanvasRenderingContext2D, r: DOMRect, cell: number, color: string) {
  ctx.fillStyle = color
  const step = cell * 2
  for (let y = Math.max(0, r.top); y < Math.min(r.bottom, window.innerHeight); y += step) {
    for (let x = Math.max(0, r.left); x < Math.min(r.right, window.innerWidth); x += step) ctx.fillRect(x, y, cell, cell)
  }
}

function transform(word: string, how: string) {
  if (how === 'uppercase') return word.toUpperCase()
  if (how === 'lowercase') return word.toLowerCase()
  if (how === 'capitalize') return word.charAt(0).toUpperCase() + word.slice(1)
  return word
}

/* ── Colour helpers ─────────────────────────────────────────────────────────── */

function groundColor() {
  const shell = document.querySelector('[data-site-shell]') as HTMLElement | null
  return shell ? getComputedStyle(shell).backgroundColor : '#ffffff'
}

/** Any CSS colour (oklch included) as [r, g, b], via a 1×1 canvas. */
function toRgb(color: string): [number, number, number] {
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const d = ctx.getImageData(0, 0, 1, 1).data
  return [d[0], d[1], d[2]]
}

/** RGBA packed for a little-endian Uint32 view of ImageData. */
const pack = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
const toPixel = (color: string) => pack(...toRgb(color))

/** The new page has painted and its fonts are in. */
async function settled() {
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  await document.fonts?.ready
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
