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

/** A dither swatch to re-render Initia with: the pattern, and how dense it is (0-1). */
export type HeroPattern = { dither: 'dither-1' | 'dither-2' | 'dither-3'; density: number }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const CELL: Record<HeroPattern['dither'], number> = { 'dither-1': 4, 'dither-2': 6, 'dither-3': 6 }

type DitherBuf = { cols: number; rows: number; acc: Float32Array; blur: Float32Array }

/**
 * Ordered (Bayer) dithering of the projected points: brightness is summed per cell,
 * softened with a 3x3 blur, then each cell either gets the swatch's mark or stays empty.
 */
function drawDithered(
  g: CanvasRenderingContext2D,
  buf: DitherBuf,
  pattern: HeroPattern,
  colour: string,
) {
  const { cols, rows, acc, blur } = buf
  const c = CELL[pattern.dither]
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let sum = 0
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy
        if (yy < 0 || yy >= rows) continue
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx
          if (xx >= 0 && xx < cols) sum += acc[yy * cols + xx]
        }
      }
      blur[y * cols + x] = sum / 9
    }
  }
  const gain = (44 / (c * c)) * pattern.density
  g.fillStyle = `rgba(${colour},${(0.45 + 0.5 * pattern.density).toFixed(2)})`
  g.beginPath()
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (blur[y * cols + x] * gain <= BAYER[(y & 3) * 4 + (x & 3)]) continue
      const px = x * c
      const py = y * c
      if (pattern.dither === 'dither-1') g.rect(px + 1, py + 1, 2, 2)
      else if (pattern.dither === 'dither-2') {
        g.moveTo(px + 4.6, py + 3)
        g.arc(px + 3, py + 3, 1.6, 0, Math.PI * 2)
      } else {
        g.rect(px, py, 3, 3)
        g.rect(px + 3, py + 3, 3, 3)
      }
    }
  }
  g.fill()
}

type HeroProps = {
  className?: string
  /** Re-render the figure in a dither pattern; null draws the plain 0/1 points. */
  pattern?: HeroPattern | null
  /** Drive assembly directly (0-1) instead of from scroll position, e.g. Ask Initia's answers. */
  progress?: number
  /** Draw in the accent colour (pink in dark mode), e.g. while Initia writes the brief. */
  hot?: boolean
  label?: string
}

export function HeroScene({
  className,
  progress,
  pattern = null,
  hot = false,
  label = 'Initia, a rotating 3D figure of light points assembling',
}: HeroProps) {
  const state = useRef({
    pts: null as HeroPoint[] | null,
    prog: 0,
    t0: 0,
    mx: 0,
    my: 0,
    /** Assembly from scrolling, counted only while the figure is on screen. */
    acc: 0,
    lastY: -1,
    lastNow: 0,
  })
  // Read through refs so prop changes apply without restarting the animation loop.
  const progressRef = useRef(progress)
  progressRef.current = progress
  const hotRef = useRef(hot)
  hotRef.current = hot
  const patternRef = useRef(pattern)
  patternRef.current = pattern
  const buf = useRef<DitherBuf | null>(null)

  const ref = useScene(({ g, w, h, frame, now, reduce, primary, accent, font }) => {
    const s = state.current
    if (!s.pts) {
      s.pts = heroPoints()
      s.t0 = now
    }
    // globals.css makes <body> the scroll container on older pages, so window.scrollY can stay 0.
    const scrollY = Math.max(0, window.scrollY, document.body.scrollTop, document.documentElement.scrollTop)
    const vh = window.innerHeight || 800
    // The loop only runs while the canvas is on screen. After a gap (it was off screen),
    // don't count the scrolling that happened meanwhile, so it assembles while you watch.
    // Only count it once the middle of the figure is well on screen (on phones the box starts
    // just below the fold).
    const box = g.canvas.getBoundingClientRect()
    const centreVisible = box.top + box.height / 2 < vh * 0.75
    if (s.lastY < 0 || now - s.lastNow > 150 || !centreVisible) s.lastY = scrollY
    s.acc = Math.max(0, Math.min(1, s.acc + (scrollY - s.lastY) / (vh * 0.22)))
    s.lastY = scrollY
    s.lastNow = now
    const intro = Math.min(1, (now - s.t0) / 1600) * 0.45
    const controlled = progressRef.current
    const target =
      controlled === undefined ? Math.min(1, intro + s.acc) : Math.max(0, Math.min(1, controlled))
    s.prog += (target - s.prog) * 0.08
    const k = reduce ? 1 : s.prog
    const e = 1 - Math.pow(1 - k, 3)

    const rot = reduce ? 0 : frame * 0.005
    const ry = rot + s.mx * 0.8
    const rx = 0.35 + s.my * 0.6
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx)
    const scale = Math.min(w, h) * 0.3

    const colour = hotRef.current ? accent : primary
    const pattern = patternRef.current
    let cell = 0
    let d: DitherBuf | null = null
    if (pattern) {
      cell = CELL[pattern.dither]
      const cols = Math.ceil(w / cell)
      const rows = Math.ceil(h / cell)
      d = buf.current
      if (!d || d.cols !== cols || d.rows !== rows) {
        d = buf.current = { cols, rows, acc: new Float32Array(cols * rows), blur: new Float32Array(cols * rows) }
      } else d.acc.fill(0)
    }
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
      if (d) {
        const ix = Math.floor(px / cell)
        const iy = Math.floor(py / cell)
        if (ix >= 0 && iy >= 0 && ix < d.cols && iy < d.rows) d.acc[iy * d.cols + ix] += b
        continue
      }
      g.fillStyle = `rgba(${colour},${b.toFixed(2)})`
      if (b > 0.85) g.fillText(z2 < -0.9 ? '1' : '0', px, py)
      else g.fillRect(px, py, 1.6 * f, 1.6 * f)
    }
    if (d && pattern) drawDithered(g, d, pattern, colour)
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

/** Each form turns its own way, so the five don't move in lockstep. Angles per frame-time unit. */
const SPINS: { x: number; y: number; z: number; wobble?: number }[] = [
  { x: 0.25, y: 0.35, z: 0.1 }, // scattered points drift and tumble
  { x: 0, y: 1.4, z: 0 }, // turns on its vertical axis
  { x: 1.1, y: 0, z: 0 }, // rolls forward
  { x: 0, y: -1.5, z: 0.45 }, // turns the other way, tilted
  { x: 0, y: 0.8, z: 0, wobble: 0.25 }, // the finished sphere, calm with a gentle nod
]

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3)

function rgbMix(a: string, b: string, t: number) {
  const pa = a.split(',').map(Number)
  const pb = b.split(',').map(Number)
  return pa.map((v, i) => Math.round(v + ((pb[i] ?? v) - v) * t)).join(',')
}

/**
 * The five method forms. They assemble one after another as the canvas scrolls
 * up through the viewport; onStage reports how many have completed so the phase
 * cards can light up in step. The last form turns accent (pink) once complete.
 */
export function MethodScene({ className, onStage }: { className?: string; onStage?: (done: number) => void }) {
  const pts = useRef<MethodPoint[] | null>(null)
  const state = useRef({ p: 0, done: -1 })
  const onStageRef = useRef(onStage)
  onStageRef.current = onStage

  const ref = useScene(({ g, w, h, frame, reduce, primary, accent }) => {
    if (!pts.current) pts.current = methodPoints()
    const s = state.current
    const rect = g.canvas.getBoundingClientRect()
    const vh = window.innerHeight || 800
    // 0 as the canvas enters at the bottom, 1 once its top reaches a quarter down the screen.
    const target = reduce ? 1 : clamp01((vh * 0.92 - rect.top) / (vh * 0.67))
    s.p = reduce ? 1 : s.p + (target - s.p) * 0.08

    const t = frame * 0.005
    const size = Math.min(h * 0.32, w / 14)
    let done = 0

    STAGES.forEach((q, k) => {
      const local = clamp01(s.p * STAGES.length - k)
      if (local >= 0.97) done++
      const e = easeOut(local)
      const spin = SPINS[k]
      const ax = reduce ? 0.3 : t * spin.x + (spin.wobble ? Math.sin(t * 3) * spin.wobble : 0)
      const ay = reduce ? 0.4 : t * spin.y
      const az = reduce ? 0 : t * spin.z
      const [cx, sx, cy, sy, cz, sz] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay), Math.cos(az), Math.sin(az)]
      const ox = (w * (k + 0.5)) / STAGES.length
      const oy = h / 2
      const last = k === STAGES.length - 1
      const col = last ? rgbMix(primary, accent, clamp01((local - 0.85) / 0.15)) : primary
      const alpha = 0.2 + 0.8 * e
      for (const p of pts.current!) {
        // From far scattered to this phase's form.
        const fx = p.rx + (p.x - p.rx) * q
        const fy = p.ry + (p.y - p.ry) * q
        const fz = p.rz + (p.z - p.rz) * q
        const spread = 1 + (1 - e) * 1.6
        let x = fx * spread, y = fy * spread, z = fz * spread
        // rotate x, then y, then z
        let y1 = y * cx - z * sx
        let z1 = y * sx + z * cx
        y = y1; z = z1
        const x1 = x * cy + z * sy
        z1 = -x * sy + z * cy
        x = x1; z = z1
        const x2 = x * cz - y * sz
        y1 = x * sz + y * cz
        x = x2; y = y1
        const f = 3 / (3 + z)
        const b = Math.max(0.12, Math.min(1, 0.6 - z * 0.4)) * alpha
        g.fillStyle = `rgba(${col},${b.toFixed(2)})`
        g.fillRect(ox + x * size * f, oy + y * size * f, 1.6 * f, 1.6 * f)
      }
    })

    if (done !== s.done) {
      s.done = done
      onStageRef.current?.(done)
    }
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
  // Where the cursor is relative to the globe (-1..1 each way), and the eased look direction.
  const look = useRef({ tx: 0, ty: 0, x: 0, y: 0 })

  const ref = useScene(({ g, w, h, frame, reduce, primary, accent }) => {
    const R = Math.min(w, h) * 0.44
    const cx = w / 2, cy = h / 2
    const L = look.current
    L.x += (L.tx - L.x) * 0.06
    L.y += (L.ty - L.y) * 0.06
    // A gentle idle sway, damped while it's looking at the cursor.
    const sway = Math.sin(frame * 0.005 * 3) * 0.85 * (1 - Math.min(1, Math.hypot(L.x, L.y)) * 0.7)
    const yaw = reduce ? 0 : sway + L.x * 0.55
    const pitch = reduce ? 0 : L.y * 0.4
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    const D = Math.PI / 180
    const P = (la: number, lo: number): [number, number, number] => {
      const c = Math.cos(la * D)
      const X = c * Math.sin(lo * D + yaw)
      const Y = Math.sin(la * D)
      const Z = c * Math.cos(lo * D + yaw)
      // Tilt toward the cursor: positive pitch turns the face down.
      return [cx + R * X, cy - R * (Y * cp - Z * sp), Y * sp + Z * cp]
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

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const move = (ev: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const L = look.current
      L.tx = Math.max(-1, Math.min(1, (ev.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5)))
      L.ty = Math.max(-1, Math.min(1, (ev.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.5)))
    }
    const reset = () => {
      look.current.tx = 0
      look.current.ty = 0
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
    }
  }, [ref])

  return (
    <canvas ref={ref} className={className} role="img" aria-label="A wireframe globe with a smiling face that turns toward your cursor" />
  )
}
