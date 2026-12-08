'use client'

import { useEffect, useRef } from 'react'

/*
 * Canvas 2D scenes for the homepage: the Initia point figure (hero),
 * the five method forms and the smiley globe.
 *
 * Colours come from the page's CSS tokens (--site-primary-rgb, --site-accent-rgb), so
 * the scenes follow the light/dark theme. Each canvas only animates while
 * it is on screen, and draws a single still frame for "reduce motion".
 */

type Frame = {
  g: CanvasRenderingContext2D
  w: number
  h: number
  /** Frames rendered so far; drives rotation (≈ 0.005 rad per frame). */
  frame: number
  now: number
  reduce: boolean
  primary: string // "r,g,b"
  accent: string // "r,g,b"
  font: string
}

type Draw = (f: Frame) => void

function readTokens(el: HTMLElement) {
  const cs = getComputedStyle(el)
  const rgb = (name: string) => cs.getPropertyValue(name).trim().split(/\s+/).join(',')
  return {
    primary: rgb('--site-primary-rgb'),
    accent: rgb('--site-accent-rgb'),
    font: cs.getPropertyValue('--font-vt323').trim() || 'monospace',
  }
}

function useScene(draw: Draw) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  drawRef.current = draw

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const g = el.getContext('2d')
    if (!g) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let tokens = readTokens(el)
    let raf = 0
    let frame = 0

    const render = (now: number) => {
      const w = el.clientWidth
      const h = el.clientHeight
      // Phones report 3x; 2x looks the same for points this small and is far cheaper to draw.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr)
        el.height = Math.round(h * dpr)
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, h)
      drawRef.current({ g, w, h, frame, now, reduce, ...tokens })
    }

    const tick = (now: number) => {
      frame++
      render(now)
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (!raf && !reduce) raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    io.observe(el)

    // Still frames (reduce motion, or off screen) still need redrawing on resize and theme change.
    const ro = new ResizeObserver(() => render(performance.now()))
    ro.observe(el)
    const mo = new MutationObserver(() => {
      tokens = readTokens(el)
      render(performance.now())
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    // Canvas text needs the web font loaded before the still frame is useful.
    document.fonts?.ready.then(() => render(performance.now()))
    render(performance.now())

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
    }
  }, [])

  return ref
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/* ── Hero: Initia point figure, assembles on scroll, tilts with the cursor ── */

type P3 = { x: number; y: number; z: number }
type HeroPoint = P3 & { sx: number; sy: number; sz: number }

function heroPoints(): HeroPoint[] {
  const pts: P3[] = []
  const n = 1500
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = GOLDEN * i
    pts.push({ x: Math.cos(th) * r * 0.82, y: y * 1.05, z: Math.sin(th) * r * 0.82 })
  }
  for (let i = 0; i < 700; i++) {
    const a = (i / 700) * Math.PI * 2
    pts.push({ x: Math.cos(a) * 1.45, y: Math.sin(a * 3) * 0.08, z: Math.sin(a) * 1.45 })
  }
  const spread = () => (Math.random() - 0.5) * 6
  return pts.map((p) => ({ ...p, sx: spread(), sy: spread(), sz: spread() }))
}

type HeroProps = {
  className?: string
  /** Drive assembly directly (0-1) instead of from scroll position, e.g. Ask Initia's answers. */
  progress?: number
  /** Draw in the accent colour (pink in dark mode), e.g. while Initia writes the brief. */
  hot?: boolean
  label?: string
}

export function HeroScene({
  className,
  progress,
  hot = false,
  label = 'Initia, a rotating 3D figure of light points assembling',
}: HeroProps) {
  const state = useRef({ pts: null as HeroPoint[] | null, prog: 0, t0: 0, mx: 0, my: 0 })
  // Read through refs so prop changes apply without restarting the animation loop.
  const progressRef = useRef(progress)
  progressRef.current = progress
  const hotRef = useRef(hot)
  hotRef.current = hot

  const ref = useScene(({ g, w, h, frame, now, reduce, primary, accent, font }) => {
    const s = state.current
    if (!s.pts) {
      s.pts = heroPoints()
      s.t0 = now
    }
    // globals.css makes <body> the scroll container, so window.scrollY can stay 0.
    const scrollY = Math.max(0, window.scrollY, document.body.scrollTop, document.documentElement.scrollTop)
    const vh = window.innerHeight || 800
    const intro = Math.min(1, (now - s.t0) / 1600) * 0.35
    const controlled = progressRef.current
    const target =
      controlled === undefined ? Math.min(1, intro + scrollY / (vh * 0.55)) : Math.max(0, Math.min(1, controlled))
    s.prog += (target - s.prog) * 0.08
    const k = reduce ? 1 : s.prog
    const e = 1 - Math.pow(1 - k, 3)

    const rot = reduce ? 0 : frame * 0.005
    const ry = rot + s.mx * 0.8
    const rx = 0.35 + s.my * 0.6
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx)
    const scale = Math.min(w, h) * 0.3

    const colour = hotRef.current ? accent : primary
    g.font = `11px ${font}`
    for (const p of s.pts) {
      const x = p.sx + (p.x - p.sx) * e
      const y = p.sy + (p.y - p.sy) * e
      const z = p.sz + (p.z - p.sz) * e
      const x1 = x * cy - z * sy
      const z1 = x * sy + z * cy
      const y1 = y * cx - z1 * sx
      const z2 = y * sx + z1 * cx
      const f = 3 / (3 + z2)
      const px = w / 2 + x1 * scale * f
      const py = h / 2 + y1 * scale * f
      const b = Math.max(0.15, Math.min(1, 0.6 - z2 * 0.45))
      g.fillStyle = `rgba(${colour},${b.toFixed(2)})`
      if (b > 0.85) g.fillText(z2 < -0.9 ? '1' : '0', px, py)
      else g.fillRect(px, py, 1.6 * f, 1.6 * f)
    }
  })

  return (
    <canvas
      ref={ref}
      className={className}
      role="img"
      aria-label={label}
      onPointerMove={(ev) => {
        const r = ev.currentTarget.getBoundingClientRect()
        state.current.mx = (ev.clientX - r.left) / r.width - 0.5
        state.current.my = (ev.clientY - r.top) / r.height - 0.5
      }}
    />
  )
}

/* ── Method: five forms, from scattered points to a complete sphere ── */

type MethodPoint = P3 & { rx: number; ry: number; rz: number }

function methodPoints(): MethodPoint[] {
  const pts: MethodPoint[] = []
  const rand = () => (Math.random() - 0.5) * 2.6
  for (let i = 0; i < 320; i++) {
    const y = 1 - (i / 319) * 2
    const r = Math.sqrt(1 - y * y)
    const th = GOLDEN * i
    pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, rx: rand(), ry: rand(), rz: rand() })
  }
  return pts
}

const STAGES = [0, 0.35, 0.65, 0.88, 1]

export function MethodScene({ className }: { className?: string }) {
  const pts = useRef<MethodPoint[] | null>(null)

  const ref = useScene(({ g, w, h, frame, primary, accent }) => {
    if (!pts.current) pts.current = methodPoints()
    const a = frame * 0.005 * 1.4
    const ca = Math.cos(a), sa = Math.sin(a)
    const size = Math.min(h * 0.32, w / 14)
    STAGES.forEach((q, k) => {
      const ox = (w * (k + 0.5)) / STAGES.length
      const oy = h / 2
      const col = k === STAGES.length - 1 ? accent : primary
      for (const p of pts.current!) {
        const x = p.rx + (p.x - p.rx) * q
        const y = p.ry + (p.y - p.ry) * q
        const z = p.rz + (p.z - p.rz) * q
        const x1 = x * ca - z * sa
        const z1 = x * sa + z * ca
        const f = 3 / (3 + z1)
        const b = Math.max(0.15, Math.min(1, 0.6 - z1 * 0.4))
        g.fillStyle = `rgba(${col},${b.toFixed(2)})`
        g.fillRect(ox + x1 * size * f, oy + y * size * f, 1.6 * f, 1.6 * f)
      }
    })
  })

  return (
    <canvas
      ref={ref}
      className={className}
      role="img"
      aria-label="Five 3D forms, from scattered points to a complete shape, one per phase"
    />
  )
}

/* ── Globe: wireframe sphere with a smiling face ── */

export function GlobeScene({ className }: { className?: string }) {
  const ref = useScene(({ g, w, h, frame, reduce, primary, accent }) => {
    const R = Math.min(w, h) * 0.44
    const cx = w / 2, cy = h / 2
    const yaw = reduce ? 0 : Math.sin(frame * 0.005 * 3) * 0.85
    const D = Math.PI / 180
    const P = (la: number, lo: number): [number, number, number] => {
      const c = Math.cos(la * D)
      return [cx + R * c * Math.sin(lo * D + yaw), cy - R * Math.sin(la * D), c * Math.cos(lo * D + yaw)]
    }

    g.lineWidth = 2.2
    const seg = (a: [number, number, number], b: [number, number, number]) => {
      const z = (a[2] + b[2]) / 2
      g.strokeStyle = `rgba(${accent},${z > 0 ? 0.95 : 0.18})`
      g.beginPath()
      g.moveTo(a[0], a[1])
      g.lineTo(b[0], b[1])
      g.stroke()
    }
    for (let la = -75; la <= 75; la += 15) for (let lo = 0; lo < 360; lo += 6) seg(P(la, lo), P(la, lo + 6))
    for (let lo = 0; lo < 360; lo += 15) for (let la = -90; la < 90; la += 6) seg(P(la, lo), P(la + 6, lo))

    g.fillStyle = `rgba(${primary},1)`
    // eyes
    for (const eye of [-15, 15]) {
      for (let a = -8; a <= 8; a += 0.8) {
        for (let b = -4; b <= 4; b += 0.8) {
          if ((a * a) / 64 + (b * b) / 16 > 1) continue
          const p = P(20 + a, eye + b)
          if (p[2] > 0) g.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3)
        }
      }
    }
    // smile
    for (let lo = -40; lo <= 40; lo += 0.7) {
      const t = lo / 40
      const la = -14 - 20 * Math.sqrt(Math.max(0, 1 - t * t))
      for (let k = 0; k < 3; k++) {
        const p = P(la + k * 1.2, lo)
        if (p[2] > 0) {
          g.beginPath()
          g.arc(p[0], p[1], 3, 0, Math.PI * 2)
          g.fill()
        }
      }
    }
  })

  return (
    <canvas ref={ref} className={className} role="img" aria-label="A rotating wireframe globe with a smiling face" />
  )
}
