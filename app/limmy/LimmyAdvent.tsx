'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { days, type LimmyDay } from '@/limmy/days'
import { TOTAL_DAYS, isUnlocked, jhbDateLabel, parseJhbDateTime, todayDoor } from '@/limmy/unlock'
import styles from './limmy.module.css'

/* ── storage (all wrapped: private mode or blocked storage must never break the page) ── */

const WELCOMED_KEY = 'limmy-advent:welcomed'
const OPENED_KEY = 'limmy-advent:opened'

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
}

function readOpened(): number[] {
  try {
    const parsed = JSON.parse(readStorage(OPENED_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : []
  } catch {
    return []
  }
}

/* ── look ── */

const COLOURS = ['red', 'green', 'gold'] as const
type Colour = (typeof COLOURS)[number]

// Shift by one each row of six so colours run diagonally instead of in columns.
const colourFor = (day: number): Colour => {
  const i = day - 1
  return COLOURS[(i + Math.floor(i / 6)) % COLOURS.length]
}

// Fixed tilts, 0.5 to 1.5 degrees either way.
const TILTS = [-1.2, 0.8, -0.6, 1.4, -1, 0.5, 1.1, -1.4, 0.7, -0.8, 1.3, -0.5, 0.9, -1.1, 0.6, -1.3, 1, -0.7, 1.2, -0.9, 0.5, -1.5, 0.8, -0.6]
const tiltStyle = (day: number) => ({ '--tilt': `${TILTS[(day - 1) % TILTS.length]}deg` }) as CSSProperties

const pad = (n: number) => String(n).padStart(2, '0')
const dateLabel = (d: LimmyDay) => `${d.weekday} ${Number(d.date.slice(8))} Dec`.toUpperCase()

type Star = { x: number; y: number; r: number; kind: 'dot' | 'star' }

function makeSky(): Star[] {
  const sky: Star[] = []
  for (let i = 0; i < 110; i++) sky.push({ x: Math.random() * 100, y: Math.random() * 100, r: 0.8 + Math.random() * 1.4, kind: 'dot' })
  for (let i = 0; i < 9; i++) sky.push({ x: 3 + Math.random() * 94, y: 3 + Math.random() * 94, r: 5 + Math.random() * 5, kind: 'star' })
  return sky
}

type Flake = { x: number; size: number; duration: number; delay: number; drift: number; spin: number; colour: string }

const FLAKE_COLOURS = ['var(--cream)', 'var(--cream)', 'var(--cream)', 'var(--gold)']

function makeSnow(): Flake[] {
  return Array.from({ length: 48 }, (_, i) => ({
    x: Math.random() * 100,
    size: 9 + Math.random() * 14,
    duration: 10 + Math.random() * 14,
    delay: -Math.random() * 24,
    drift: -40 + Math.random() * 80,
    spin: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 360),
    colour: FLAKE_COLOURS[i % FLAKE_COLOURS.length],
  }))
}

/* ── the tree ──
 * Everything is laid out in tree units: the tree is 100 wide and TREE_H tall,
 * and the tags are placed in percentages of that, so it scales as one piece.
 * Days climb from the bottom-left (1) row by row up to the star (24).
 */
const TREE_H = 106
const TAG = 10 // tag width and height
const TAG_GAP = 2.4
// Rows from the top. Three tiers of two rows each: 2+3 | 3+4 | 5+6 = 23 tags, plus the star.
const ROW_COUNTS = [2, 3, 3, 4, 5, 6]
const ROW_Y = [26, 38, 51, 63, 76, 88]
const TIERS = [
  { top: 66, topHalf: 26, bottom: 95, bottomHalf: 47 },
  { top: 41, topHalf: 13, bottom: 70, bottomHalf: 33 },
  { top: 13, topHalf: 0, bottom: 45, bottomHalf: 25 },
]
const STAR = { x: 50, y: 11, size: 19 }

type TagSpot = { day: number; x: number; y: number }

const TAG_SPOTS: TagSpot[] = (() => {
  const spots: TagSpot[] = []
  let day = 1
  for (let r = ROW_COUNTS.length - 1; r >= 0; r--) {
    const n = ROW_COUNTS[r]
    const width = n * TAG + (n - 1) * TAG_GAP
    for (let i = 0; i < n; i++) spots.push({ day: day++, x: 50 - width / 2 + TAG / 2 + i * (TAG + TAG_GAP), y: ROW_Y[r] })
  }
  return spots
})()

const tierPath = (t: (typeof TIERS)[number], inset = 0, lift = 0) => {
  const top = t.top + inset
  const bottom = t.bottom - lift
  const bh = t.bottomHalf - inset * 1.4
  const scallops = Math.max(3, Math.round((bh * 2) / 7))
  const w = (bh * 2) / scallops
  let d = t.topHalf ? `M${50 - t.topHalf + inset} ${top} L${50 + t.topHalf - inset} ${top}` : `M50 ${top}`
  d += ` L${50 + bh} ${bottom}`
  for (let i = 0; i < scallops; i++) {
    const x0 = 50 + bh - i * w
    d += ` Q${(x0 - w / 2).toFixed(2)} ${(bottom + 3).toFixed(2)} ${(x0 - w).toFixed(2)} ${bottom}`
  }
  return d + ' Z'
}

const tinselPath = (t: (typeof TIERS)[number]) => {
  const y = t.bottom - 2.2
  const half = t.bottomHalf - 4
  return `M${50 - half} ${y} Q50 ${y + 2.6} ${50 + half} ${y}`
}

/* A string of lights over each row; bulbs hang between the tags and at both ends. */
const LIGHT_COLOURS = ['red', 'gold', 'green', 'cream'] as const
const STRINGS = (() => {
  let k = 0
  return ROW_COUNTS.map((n, r) => {
    const width = n * TAG + (n - 1) * TAG_GAP
    const left = 50 - width / 2 - 2.5
    const right = 50 + width / 2 + 2.5
    const y = ROW_Y[r] - TAG / 2 - 0.8
    const xs = [left, ...Array.from({ length: n - 1 }, (_, i) => 50 - width / 2 + TAG + TAG_GAP / 2 + i * (TAG + TAG_GAP)), right]
    let d = `M${left - 1.5} ${y - 0.6}`
    xs.forEach((x, i) => {
      const prev = i === 0 ? left - 1.5 : xs[i - 1]
      d += ` Q${((prev + x) / 2).toFixed(2)} ${(y + 1.6).toFixed(2)} ${x.toFixed(2)} ${y}`
    })
    d += ` Q${(right + 0.75).toFixed(2)} ${(y + 0.6).toFixed(2)} ${(right + 1.5).toFixed(2)} ${y - 0.6}`
    const bulbs = xs.map((x, i) => ({ x, y, colour: LIGHT_COLOURS[k++ % LIGHT_COLOURS.length], tilt: (i % 2 ? 1 : -1) * 10 }))
    return { d, bulbs }
  })
})()

const pct = (x: number, y: number) => ({ left: `${x}%`, top: `${(y / TREE_H) * 100}%` })

/* ── spotify ── */

function spotifyTrackId(url: string): string | null {
  const m = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]+)/.exec(url)
  return m ? m[1] : null
}

const spotifySearch = (d: LimmyDay) => `https://open.spotify.com/search/${encodeURIComponent(`${d.artist} ${d.song}`)}`

/* ── component ── */

type View = 'welcome' | 'wall' | 'reader'
type DoorState = 'locked' | 'today' | 'opened'

const PAGE_SIZES = '100vw'

export default function LimmyAdvent({ fontClassName }: { fontClassName: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const doorRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastDoorRef = useRef<number | null>(null)

  const [mounted, setMounted] = useState(false)
  const [now, setNow] = useState<Date>(() => new Date(0))
  const [simulated, setSimulated] = useState(false)
  const [preview, setPreview] = useState(false)
  const [view, setView] = useState<View>('wall')
  const [opened, setOpened] = useState<number[]>([])
  const [readerDay, setReaderDay] = useState<number | null>(null)
  const [shaking, setShaking] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const [sky, setSky] = useState<Star[]>([])
  const [snow, setSnow] = useState<Flake[]>([])

  // Everything time- and storage-dependent happens after mount, so the server
  // render never disagrees with the client.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const isPreview = params.has('preview')
    const simDate = isPreview && params.get('date') ? parseJhbDateTime(params.get('date')!) : null

    setPreview(isPreview)
    setSimulated(Boolean(simDate))
    setNow(simDate ?? new Date())
    setOpened(readOpened())
    setView(readStorage(WELCOMED_KEY) ? 'wall' : 'welcome')
    setSky(makeSky())
    setSnow(makeSnow())
    setMounted(true)

    if (simDate) return
    const tick = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(tick)
  }, [])

  // Plain preview unlocks everything; preview with a date runs the real rule at that moment.
  const unlocked = useCallback((day: number) => (preview && !simulated) || isUnlocked(day, now), [preview, simulated, now])
  const today = todayDoor(now)

  const doorState = (day: number): DoorState => {
    if (!unlocked(day)) return 'locked'
    if (day === today && !opened.includes(day)) return 'today'
    return 'opened'
  }

  const markOpened = useCallback((day: number) => {
    setOpened((prev) => {
      if (prev.includes(day)) return prev
      const next = [...prev, day]
      writeStorage(OPENED_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const scrollTop = () => rootRef.current?.scrollTo({ top: 0 })

  const openDoor = (day: number) => {
    if (!unlocked(day)) {
      setShaking(day)
      window.setTimeout(() => setShaking((s) => (s === day ? null : s)), 450)
      return
    }
    lastDoorRef.current = day
    markOpened(day)
    setReaderDay(day)
    setZoomed(false)
    setView('reader')
    scrollTop()
  }

  const goTo = useCallback(
    (day: number) => {
      if (day < 1 || day > TOTAL_DAYS || !unlocked(day)) return
      lastDoorRef.current = day
      markOpened(day)
      setReaderDay(day)
      setZoomed(false)
      rootRef.current?.scrollTo({ top: 0 })
    },
    [unlocked, markOpened],
  )

  const closeReader = useCallback(() => {
    setView('wall')
    setReaderDay(null)
    setZoomed(false)
  }, [])

  const finishWelcome = () => {
    writeStorage(WELCOMED_KEY, '1')
    setView('wall')
    scrollTop()
  }

  // Keyboard in the reader: arrows move between unlocked days, Escape closes.
  useEffect(() => {
    if (view !== 'reader' || readerDay === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goTo(readerDay - 1)
      else if (e.key === 'ArrowRight') goTo(readerDay + 1)
      else if (e.key === 'Escape') closeReader()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, readerDay, goTo, closeReader])

  // Move focus with the view so keyboard users land somewhere sensible.
  useEffect(() => {
    if (view === 'reader') closeRef.current?.focus({ preventScroll: true })
    if (view === 'wall' && lastDoorRef.current) doorRefs.current[lastDoorRef.current]?.focus({ preventScroll: true })
  }, [view])

  const toggleZoom = () => {
    if (window.matchMedia('(max-width: 820px)').matches) return
    setZoomed((z) => !z)
  }

  const todayData = today ? days[today - 1] : null

  return (
    <div ref={rootRef} className={`${styles.root} ${fontClassName}`}>
      <svg className={styles.defs} aria-hidden="true" focusable="false">
        <filter id="limmy-wobble" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* A lighter hand-drawn wobble for the walk-in door, which is small and then zoomed. */}
        <filter id="limmy-wobble-soft" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <symbol id="limmy-flake" viewBox="-12 -12 24 24">
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M0 0 V-10.5 M0 -6.5 L-3.4 -9.6 M0 -6.5 L3.4 -9.6 M0 -3 L-2.2 -4.8 M0 -3 L2.2 -4.8" />
            ))}
          </g>
        </symbol>
      </svg>

      <svg className={styles.sky} aria-hidden="true" focusable="false">
        {sky.map((s, i) =>
          s.kind === 'dot' ? (
            <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} />
          ) : (
            <svg key={i} x={`${s.x}%`} y={`${s.y}%`} overflow="visible">
              <path
                transform={`scale(${s.r / 10})`}
                d="M0,-10 C1,-2 2,-1 10,0 C2,1 1,2 0,10 C-1,2 -2,1 -10,0 C-2,-1 -1,-2 0,-10 Z"
              />
            </svg>
          ),
        )}
      </svg>

      <div className={styles.snow} aria-hidden="true">
        {snow.map((f, i) => (
          <svg
            key={i}
            className={styles.flake}
            style={
              {
                left: `${f.x}%`,
                width: f.size,
                height: f.size,
                color: f.colour,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                '--drift': `${f.drift}px`,
                '--spin': `${f.spin}deg`,
              } as CSSProperties
            }
          >
            <use href="#limmy-flake" />
          </svg>
        ))}
      </div>

      {mounted && preview && (
        <p className={styles.previewBadge}>
          PREVIEW{simulated ? ` · ${jhbDateLabel(now)} ${now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Johannesburg', hour: '2-digit', minute: '2-digit' })}` : ' · all open'}
        </p>
      )}

      {mounted && view === 'welcome' && (
        <main className={styles.welcome}>
          <div className={styles.welcomeCard}>
            <Holly className={styles.holly} />
            <h1 className={styles.welcomeTitle}>Hello, Ramen.</h1>
            <p className={styles.welcomeLead}>
              This is your advent calendar &rsquo;26. You already know how this works: 24 days until Christmas, one
              door to open every day. Each morning at 7, the door of the day unlocks for you. This time, behind each
              door you will find a song that frames the day.
            </p>
            <p className={styles.welcomeLead}>
              Make sure you have 5&ndash;10 minutes with your headphones on, so you can sink into the little story I
              wrote for you.
            </p>
            <p className={styles.welcomeLead}>I love you.</p>
            <p className={styles.welcomeSign}>
              In Liebe,
              <br />
              Deine Miso
            </p>
            <button type="button" className={styles.bigButton} onClick={finishWelcome}>
              Lemme see already
            </button>
          </div>
        </main>
      )}

      {mounted && view === 'wall' && (
        <main className={styles.wall}>
          <header className={styles.wallHeader}>
            <h1 className={styles.wallTitle}>
              LIMMY<span className={styles.apostrophe}>&rsquo;</span>S ADVENT
            </h1>
            <p className={styles.wallDate}>{jhbDateLabel(now)}</p>
            <button type="button" className={styles.helloLink} onClick={() => setView('welcome')}>
              how this works
            </button>
          </header>

          <div className={styles.treeStage}>
            <div className={styles.tree}>
              <TreeDrawing />
              {[...TAG_SPOTS, { day: 24, x: STAR.x, y: STAR.y }].map(({ day: n, x, y }) => {
                const d = days[n - 1]
                const state = doorState(n)
                const label =
                  state === 'locked' ? `Day ${n}, locked` : state === 'today' ? `Day ${n}, today, open the door` : `Day ${n}, opened`
                const isStar = n === 24
                const showThumb = !isStar && state === 'opened' && d.image
                return (
                  <button
                    key={n}
                    type="button"
                    ref={(el) => {
                      doorRefs.current[n] = el
                    }}
                    aria-label={label}
                    aria-disabled={state === 'locked' || undefined}
                    onClick={() => openDoor(n)}
                    style={{ ...pct(x, y), ...tiltStyle(n) }}
                    className={[
                      isStar ? styles.star : styles.door,
                      styles[state],
                      state === 'opened' && !showThumb && !isStar ? styles.red : '',
                      shaking === n ? styles.shake : '',
                    ].join(' ')}
                  >
                    {isStar && <StarShape />}
                    {showThumb ? (
                      <>
                        <Image src={d.image!} alt="" fill sizes="(max-width: 820px) 12vw, 90px" className={styles.thumb} />
                        <span className={styles.thumbNumber}>{pad(n)}</span>
                      </>
                    ) : (
                      <span className={styles.number}>{n}</span>
                    )}
                    {state === 'today' && !isStar && <Headphones className={styles.headphones} />}
                  </button>
                )
              })}
            </div>
          </div>


          {/* Warm the cache for today's page so the door opens onto it straight away. */}
          {todayData?.image && (
            <div hidden>
              <Image src={todayData.image} alt="" width={1600} height={2300} sizes={PAGE_SIZES} priority />
            </div>
          )}
        </main>
      )}

      {mounted && view === 'reader' && readerDay !== null && (
        <Reader
          day={days[readerDay - 1]}
          isToday={readerDay === today}
          zoomed={zoomed}
          onToggleZoom={toggleZoom}
          canPrev={readerDay > 1 && unlocked(readerDay - 1)}
          canNext={readerDay < TOTAL_DAYS && unlocked(readerDay + 1)}
          onPrev={() => goTo(readerDay - 1)}
          onNext={() => goTo(readerDay + 1)}
          onClose={closeReader}
          closeRef={closeRef}
          onReveal={scrollTop}
        />
      )}

      <div className={styles.grain} aria-hidden="true" />
    </div>
  )
}

/* ── reader ── */

function Reader(props: {
  day: LimmyDay
  isToday: boolean
  zoomed: boolean
  onToggleZoom: () => void
  canPrev: boolean
  canNext: boolean
  onPrev: () => void
  onNext: () => void
  onClose: () => void
  closeRef: React.RefObject<HTMLButtonElement>
  onReveal: () => void
}) {
  const { day, zoomed } = props
  return (
    <main className={`${styles.reader} ${zoomed ? styles.zoomed : ''}`} aria-label={`Day ${day.day}`}>
      <nav className={styles.readerBar} aria-label="Days">
        <button type="button" className={styles.arrow} onClick={props.onPrev} disabled={!props.canPrev} aria-label="Previous day">
          <Arrow dir="left" />
        </button>
        <p className={styles.readerTitle}>
          DAY {pad(day.day)} <span className={styles.readerDate}>· {dateLabel(day)}</span>
        </p>
        <button type="button" className={styles.arrow} onClick={props.onNext} disabled={!props.canNext} aria-label="Next day">
          <Arrow dir="right" />
        </button>
        <button type="button" ref={props.closeRef} className={styles.close} onClick={props.onClose}>
          back to the tree
        </button>
      </nav>

      <ReaderBody
        key={day.day}
        day={day}
        isToday={props.isToday}
        zoomed={zoomed}
        onToggleZoom={props.onToggleZoom}
        onReveal={props.onReveal}
      />
    </main>
  )
}

/*
 * Each day is two screens: first the song on its own, then (after walking through
 * the door) the comic page. The song panel is never unmounted, only hidden and moved
 * with CSS, so the Spotify player keeps playing across the switch.
 */
type Stage = 'song' | 'opening' | 'page'

// Keep in step with the 3.4s animations in limmy.module.css (.walk*).
const WALK_MS = 3400

/*
 * First person: you stand in a little room with the day's door at the far wall.
 * The whole room comes towards you as you walk (the view bobs with each step),
 * you stop at the door, it creaks open onto the day's comic, and you walk into it.
 * Days without a page yet open onto plain orange light instead.
 */
function WalkIn({ day, image }: { day: number; image?: string | null }) {
  return (
    <div className={styles.walk} aria-hidden="true">
      <div className={styles.walkBob}>
        <div className={styles.walkScene}>
          <div className={styles.walkWall} />
          <div className={styles.walkFloor}>
            <div className={styles.walkPlanks} />
          </div>
          <div className={styles.walkSpill} />
          <div className={styles.walkFrame}>
            <div className={styles.walkLight}>
              {image && <Image src={image} alt="" fill sizes={PAGE_SIZES} className={styles.walkComic} />}
            </div>
            <div className={`${styles.walkDoor} ${styles[`walkDoor_${colourFor(day)}`]}`}>
              <span className={styles.walkPane} />
              <WalkWreath />
              <span className={styles.walkTag}>{pad(day)}</span>
              <span className={styles.walkPanel} />
              <span className={styles.walkKnob} />
            </div>
          </div>
        </div>
      </div>
      <div className={styles.walkFlash} />
    </div>
  )
}

/* A wreath drawn like the comics: flat leaves, thin brown outlines, red berries and a bow. */
const WREATH_LEAVES = Array.from({ length: 14 }, (_, i) => (i * 360) / 14)

function WalkWreath() {
  return (
    <svg className={styles.walkWreath} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="33" fill="none" stroke="#2a1712" strokeWidth="17" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#3f7d55" strokeWidth="14" />
      {WREATH_LEAVES.map((a, i) => (
        <ellipse
          key={a}
          cx="50"
          cy="17"
          rx="5.5"
          ry="10"
          transform={`rotate(${a + (i % 2 ? 9 : -9)} 50 50) rotate(${i % 2 ? 35 : -35} 50 17)`}
          fill={i % 2 ? '#2f6544' : '#4f9467'}
          stroke="#2a1712"
          strokeWidth="1.4"
        />
      ))}
      {[30, 100, 150, 215, 300].map((a) => (
        <circle key={a} cx="50" cy="19" r="3.4" transform={`rotate(${a} 50 50)`} fill="#c0442f" stroke="#2a1712" strokeWidth="1.2" />
      ))}
      <g stroke="#2a1712" strokeWidth="1.6" strokeLinejoin="round" fill="#c0442f">
        <path d="M50 84 L34 74 L33 92 Z" />
        <path d="M50 84 L66 74 L67 92 Z" />
        <path d="M48 86 L42 99 L47 97 L50 88 Z" />
        <path d="M52 86 L58 99 L53 97 L50 88 Z" />
        <rect x="45.5" y="80" width="9" height="8" rx="2" />
      </g>
    </svg>
  )
}

function ReaderBody(props: {
  day: LimmyDay
  isToday: boolean
  zoomed: boolean
  onToggleZoom: () => void
  onReveal: () => void
}) {
  const { day, zoomed } = props
  const [stage, setStage] = useState<Stage>('song')
  const pageRef = useRef<HTMLButtonElement>(null)

  const reveal = () => {
    if (stage !== 'song') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setStage(reduced ? 'page' : 'opening')
    props.onReveal()
    if (!reduced) window.setTimeout(() => setStage('page'), WALK_MS)
  }

  useEffect(() => {
    if (stage === 'page') pageRef.current?.focus({ preventScroll: true })
  }, [stage])

  return (
    <div className={`${styles.readerBody} ${styles[`stage_${stage}`]}`}>
      <div className={styles.pageWrap} aria-hidden={stage === 'song' || undefined}>
        {day.image ? (
          <button
            type="button"
            ref={pageRef}
            className={styles.pageButton}
            onClick={props.onToggleZoom}
            aria-label={zoomed ? 'Fit the page to the window' : 'Zoom the page to full width'}
          >
            <Image
              src={day.image}
              alt={`Comic page for day ${day.day}`}
              width={1600}
              height={2300}
              sizes={PAGE_SIZES}
              priority={props.isToday}
              loading="eager"
              className={styles.pageImage}
            />
          </button>
        ) : (
          <div className={`${styles.drying} ${styles[colourFor(day.day)]}`}>
            <p className={styles.dryingTitle}>Still drying.</p>
            <p className={styles.dryingText}>
              Lizzy is finishing this page.
              <br />
              Come back in a bit.
            </p>
          </div>
        )}
      </div>

      {stage === 'opening' && <WalkIn day={day.day} image={day.image} />}

      <SongPanel day={day} stage={stage} onReveal={reveal} />
    </div>
  )
}

/*
 * On the page screen the card is hidden (not removed, so the music keeps playing)
 * and a small link at the bottom takes its place, in case the player gets closed.
 */
function SongPanel({ day, stage, onReveal }: { day: LimmyDay; stage: Stage; onReveal: () => void }) {
  const trackId = day.spotifyUrl ? spotifyTrackId(day.spotifyUrl) : null
  const onPage = stage !== 'song'
  return (
    <aside className={styles.songPanel} aria-label="Today's song">
      <p className={styles.songCaption}>today&rsquo;s song</p>
      <div className={styles.songCard} aria-hidden={onPage || undefined}>
        <p className={styles.songArtist}>{day.artist}</p>
        <p className={styles.songTitle}>{day.song}</p>

        {trackId && (
          <iframe
            key={trackId}
            className={styles.embed}
            title={`${day.artist}, ${day.song} on Spotify`}
            src={`https://open.spotify.com/embed/track/${trackId}`}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            tabIndex={onPage ? -1 : undefined}
          />
        )}

        {day.spotifyUrl ? (
          <a className={styles.spotifyButton} href={day.spotifyUrl} target="_blank" rel="noopener noreferrer">
            Open in Spotify
          </a>
        ) : (
          <a className={styles.spotifyButton} href={spotifySearch(day)} target="_blank" rel="noopener noreferrer">
            Find it on Spotify
          </a>
        )}
      </div>
      {stage === 'song' ? (
        <>
          <p className={styles.songHint}>Headphones on. Press play first.</p>
          <button type="button" className={`${styles.bigButton} ${styles.revealButton}`} onClick={onReveal}>
            Playing! Open door
          </button>
        </>
      ) : (
        <a className={styles.songLink} href={day.spotifyUrl ?? spotifySearch(day)} target="_blank" rel="noopener noreferrer">
          <svg className={styles.playDot} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <circle cx="20" cy="20" r="18" fill="var(--red)" stroke="var(--ink)" strokeWidth="3" />
            <path d="M16 12.5 L28 20 L16 27.5 Z" fill="var(--cream)" />
          </svg>
          <span>
            {day.artist} &middot; {day.song}
          </span>
        </a>
      )}
    </aside>
  )
}

/* ── little drawings ── */

/*
 * The tree itself: trunk, three scalloped tiers with a dashed tinsel line, and a
 * string of lights over each row. The lights chase: each colour takes its turn
 * to glow (red, gold, green, cream) while the rest go dim.
 */
const CHASE_S = 2.4
const CHASE_GROUPS = 4

function TreeDrawing() {
  let bulb = 0
  return (
    <svg className={styles.treeSvg} viewBox={`0 0 100 ${TREE_H}`} aria-hidden="true" focusable="false">
      <defs>
        <filter id="limmy-bulb-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="0.9" />
        </filter>
      </defs>
      <rect x="44.5" y="92" width="11" height="12.5" rx="0.8" fill="#7a4529" stroke="var(--ink)" strokeWidth="0.7" />
      <path d="M50 94 V103" stroke="var(--cream)" strokeWidth="0.5" strokeDasharray="1.2 1.2" />
      {TIERS.map((t, i) => (
        <g key={i}>
          <path d={tierPath(t)} fill="#2f8a4f" stroke="var(--ink)" strokeWidth="0.7" strokeLinejoin="round" />
          <path d={tinselPath(t)} fill="none" stroke="var(--cream)" strokeWidth="0.45" strokeDasharray="1.4 1.2" strokeLinecap="round" opacity="0.85" />
        </g>
      ))}
      {STRINGS.map((row, r) => (
        <g key={r}>
          <path d={row.d} fill="none" stroke="var(--ink)" strokeWidth="0.45" strokeLinecap="round" />
          {row.bulbs.map((b) => {
            const delay = { animationDelay: `${((bulb++ % CHASE_GROUPS) * CHASE_S) / CHASE_GROUPS}s` }
            return (
              <g key={b.x} transform={`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${b.tilt})`}>
                <ellipse cx="0" cy="1.9" rx="1.7" ry="2" filter="url(#limmy-bulb-glow)" className={`${styles.bulbGlow} ${styles[`bulb_${b.colour}`]}`} style={delay} />
                <rect x="-0.5" y="0" width="1" height="0.8" fill="var(--ink)" />
                <ellipse cx="0" cy="1.9" rx="0.85" ry="1.25" className={`${styles.bulb} ${styles[`bulb_${b.colour}`]}`} style={delay} />
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
}

/* The star on top, for day 24: a cream star with a dashed red star inside. */
const starPoints = (outer: number, inner: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer
    const a = (Math.PI / 5) * i - Math.PI / 2
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(52 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')

function StarShape() {
  return (
    <svg className={styles.starSvg} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <polygon points={starPoints(49, 22)} className={styles.starFill} stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" />
      <polygon points={starPoints(38, 17)} fill="none" stroke="var(--red)" strokeWidth="2" strokeDasharray="5 4" strokeLinejoin="round" />
    </svg>
  )
}

/* A holly sprig: two leaves and three berries. */
function Holly({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 70" aria-hidden="true" focusable="false">
      <g stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
        <path d="M58 40 C40 18 20 16 4 22 C14 26 12 32 20 34 C16 40 26 42 30 40 C34 46 46 44 58 40 Z" fill="#2f8a4f" />
        <path d="M62 40 C80 18 100 16 116 22 C106 26 108 32 100 34 C104 40 94 42 90 40 C86 46 74 44 62 40 Z" fill="#2f8a4f" />
        <circle cx="54" cy="46" r="8" fill="var(--red)" />
        <circle cx="68" cy="46" r="8" fill="var(--red)" />
        <circle cx="61" cy="34" r="8" fill="var(--red)" />
      </g>
    </svg>
  )
}

function Headphones({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M6 19 V16 a10 10 0 0 1 20 0 V19" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <rect x="3.5" y="17.5" width="6" height="10" rx="2.5" fill="currentColor" />
      <rect x="22.5" y="17.5" width="6" height="10" rx="2.5" fill="currentColor" />
    </svg>
  )
}

function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        d={dir === 'left' ? 'M15 4 L7 12 L15 20' : 'M9 4 L17 12 L9 20'}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
