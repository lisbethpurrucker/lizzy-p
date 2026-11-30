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

const COLOURS = ['orange', 'teal', 'mustard'] as const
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

type Flake = { x: number; size: number; duration: number; delay: number; drift: number }

function makeSnow(): Flake[] {
  return Array.from({ length: 70 }, () => ({
    x: Math.random() * 100,
    size: 2 + Math.random() * 4,
    duration: 9 + Math.random() * 14,
    delay: -Math.random() * 23,
    drift: -30 + Math.random() * 60,
  }))
}

/* A string of lights for the top of the door wall. */
const GARLAND_W = 1000
const GARLAND_SPANS = 6
const garlandY = (x: number) => {
  const t = (x % (GARLAND_W / GARLAND_SPANS)) / (GARLAND_W / GARLAND_SPANS)
  return 6 + 26 * 4 * t * (1 - t)
}
const GARLAND_PATH = Array.from({ length: 101 }, (_, i) => {
  const x = (i / 100) * GARLAND_W
  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${garlandY(x === GARLAND_W ? GARLAND_W - 0.01 : x).toFixed(1)}`
}).join(' ')
const BULBS = Array.from({ length: 23 }, (_, i) => {
  const x = ((i + 0.5) / 23) * GARLAND_W
  return { x, y: garlandY(x), colour: (['orange', 'teal', 'mustard', 'cream'] as const)[i % 4], tilt: (i % 2 ? 1 : -1) * (6 + (i % 3) * 4) }
})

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
  const [opening, setOpening] = useState<number | null>(null)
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
    setOpening(day)
    setView('reader')
    scrollTop()
    window.setTimeout(() => setOpening((o) => (o === day ? null : o)), 650)
  }

  const goTo = useCallback(
    (day: number) => {
      if (day < 1 || day > TOTAL_DAYS || !unlocked(day)) return
      lastDoorRef.current = day
      markOpened(day)
      setReaderDay(day)
      setOpening(null)
      rootRef.current?.scrollTo({ top: 0 })
    },
    [unlocked, markOpened],
  )

  const closeReader = useCallback(() => {
    setView('wall')
    setReaderDay(null)
    setZoomed(false)
    setOpening(null)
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
          <span
            key={i}
            className={styles.flake}
            style={
              {
                left: `${f.x}%`,
                width: f.size,
                height: f.size,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                '--drift': `${f.drift}px`,
              } as CSSProperties
            }
          />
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
            <h1 className={styles.welcomeTitle}>Morning, Limmy.</h1>
            <p className={styles.welcomeLead}>
              You already know how this works: 24 days until Christmas, one door to open every day. This time,
              behind each door you will find one page and one song.
            </p>
            <p className={styles.welcomeLead}>
              Make sure you have 5&ndash;10 minutes with your headphones on, so you can sink into the little story I
              wrote for you.
            </p>
            <button type="button" className={styles.bigButton} onClick={finishWelcome}>
              Let me see already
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
          </header>

          <Garland />

          <div className={styles.frame}>
            <ol className={styles.grid}>
              {days.map((d) => {
                const state = doorState(d.day)
                const label =
                  state === 'locked'
                    ? `Day ${d.day}, locked`
                    : state === 'today'
                      ? `Day ${d.day}, today, open the door`
                      : `Day ${d.day}, opened`
                const showThumb = state === 'opened' && d.image
                return (
                  <li key={d.day} className={styles.cell}>
                    <button
                      type="button"
                      ref={(el) => {
                        doorRefs.current[d.day] = el
                      }}
                      aria-label={label}
                      aria-disabled={state === 'locked' || undefined}
                      onClick={() => openDoor(d.day)}
                      style={tiltStyle(d.day)}
                      className={[
                        styles.door,
                        styles[state],
                        state === 'locked' ? '' : styles[colourFor(d.day)],
                        shaking === d.day ? styles.shake : '',
                      ].join(' ')}
                    >
                      {showThumb ? (
                        <>
                          <Image
                            src={d.image!}
                            alt=""
                            fill
                            sizes="(max-width: 820px) 25vw, 170px"
                            className={styles.thumb}
                          />
                          <span className={styles.thumbNumber}>{pad(d.day)}</span>
                        </>
                      ) : (
                        <span className={styles.number}>{d.day}</span>
                      )}
                      {state === 'today' && <Headphones className={styles.headphones} />}
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>

          <footer className={styles.wallFooter}>
            <button type="button" className={styles.textLink} onClick={() => setView('welcome')}>
              how this works
            </button>
          </footer>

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
          opening={opening === readerDay}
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
  opening: boolean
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
        <button type="button" ref={props.closeRef} className={styles.close} onClick={props.onClose} aria-label="Close, back to the doors">
          <span aria-hidden="true">doors</span>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M4 4 L16 16 M16 4 L4 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
      </nav>

      <div className={styles.readerBody} key={day.day}>
        <div className={styles.pageWrap}>
          {day.image ? (
            <button
              type="button"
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
          {props.opening && (
            <div className={styles.doorLayer} aria-hidden="true">
              <div className={`${styles.doorPanel} ${styles[colourFor(day.day)]}`}>
                <span className={styles.doorPanelNumber}>{day.day}</span>
              </div>
            </div>
          )}
        </div>

        <SongPanel day={day} />
      </div>

    </main>
  )
}

function SongPanel({ day }: { day: LimmyDay }) {
  const trackId = day.spotifyUrl ? spotifyTrackId(day.spotifyUrl) : null
  return (
    <aside className={styles.songPanel} aria-label="Today's song">
      <p className={styles.songCaption}>today&rsquo;s song</p>
      <div className={styles.songCard}>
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
            loading="lazy"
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
      <p className={styles.songHint}>Headphones on. Press play, then read.</p>
    </aside>
  )
}

/* ── little drawings ── */

function Garland() {
  return (
    <svg className={styles.garland} viewBox={`0 0 ${GARLAND_W} 60`} aria-hidden="true" focusable="false">
      <path d={GARLAND_PATH} fill="none" stroke="#2a1712" strokeWidth="3" strokeLinecap="round" />
      {BULBS.map((b, i) => (
        <g key={i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.tilt})`}>
          <rect x="-4" y="0" width="8" height="7" rx="1.5" fill="#2a1712" />
          <ellipse
            cx="0"
            cy="16"
            rx="7"
            ry="10"
            className={`${styles.bulb} ${styles[`bulb_${b.colour}`]}`}
            style={{ animationDelay: `${(i % 5) * 0.45}s` }}
          />
        </g>
      ))}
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
