import Link from 'next/link'
import styles from './page.module.css'
import { homeFonts } from './_home/fonts'
import { HeroScene, MethodScene, GlobeScene } from './_home/scenes'
import ThemeToggle from './_home/ThemeToggle'
import { client, isConfigured } from '@/sanity/lib/client'
import { getSiteSettingsQuery } from '@/sanity/lib/queries'

export const revalidate = 60

const FALLBACK_EMAIL = 'lisbethpurrucker@gmail.com'

const NAV = [
  { href: '/', label: '/work', current: true },
  { href: '/play', label: '/play' },
  { href: '/film', label: '/film' },
  { href: '/notes', label: '/notes' },
  { href: '/words', label: '/words' },
  { href: '#about', label: '/about' },
]

const STATS = [
  { value: '50k', label: 'users on a solo-built MVP' },
  { value: '€500k+', label: 'raised as co-founder & CTO' },
  { value: '3', label: 'products built from zero' },
  { value: '5 yrs', label: 'teaching developers' },
]

const PHASES = [
  { title: 'THRESHOLD', text: 'The Init Sprint: scope, prototype, architecture and a roadmap in 2–3 weeks.' },
  { title: 'FOUNDATIONS', text: 'Stack, security and data set up properly, so nothing gets rebuilt.' },
  { title: 'BUILD', text: 'The MVP in short cycles. A demo every two weeks, in plain language.' },
  { title: 'LAUNCH', text: 'Real users, analytics and a tech story investors take seriously.' },
  { title: 'RELEASE ✦', text: 'Everything documented, your next engineer or CTO onboarded, keys handed over.', hot: true },
]

const WORK = [
  { name: 'QUOUCH', shot: 'd1', text: 'Solo-built MVP to 50k users. Co-founder & CTO, €500k+ raised, €10k MRR.' },
  { name: 'DEMI', shot: 'd2', text: 'Fintech app built from zero as co-founder & CTO. Now the first Initia client.' },
  { name: 'ĀERA', shot: 'd3', text: 'Corporate breathwork, from concept to a working MVP. [RESULT]' },
] as const

/* Circuit traces: grey tracks with pink signals travelling along them. */
const TRACES_A = ['M0 30 H180 L210 60 H420 L450 30 H640']
const TRACES_B = ['M0 60 H120 L150 30 H180 L210 60 H420 L450 30 H640']
const TRACES_COMMON = [
  'M0 90 H90 L120 60 H160',
  'M260 100 H520 L550 70 H760 L790 100 H1200',
  'M640 30 H900 L930 60 H1200',
  'M820 10 V30',
  'M340 60 V100',
  'M1000 60 V100 H1080',
]
const NODES: [number, number][] = [
  [180, 30], [420, 60], [640, 30], [160, 60], [260, 100], [520, 100],
  [760, 70], [900, 30], [820, 10], [340, 60], [1080, 100], [1000, 60],
]

function Circuit({ variant }: { variant: 'a' | 'b' }) {
  const paths = [...(variant === 'a' ? TRACES_A : TRACES_B), ...TRACES_COMMON]
  return (
    <svg className={styles.circuit} aria-hidden="true" viewBox="0 0 1200 120" preserveAspectRatio="xMidYMid slice">
      <g className={styles.traces}>{paths.map((d) => <path key={d} d={d} />)}</g>
      <g className={styles.signals}>{paths.map((d) => <path key={d} d={d} />)}</g>
      <g className={styles.nodes}>{NODES.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" />)}</g>
    </svg>
  )
}

function PixelSmiley() {
  const px: [number, number, number, number][] = [
    [1, 1, 1, 1], [2, 0, 2, 1], [4, 1, 1, 1], [7, 1, 1, 1], [8, 0, 2, 1], [10, 1, 1, 1],
    [0, 5, 1, 2], [11, 5, 1, 2], [1, 7, 1, 1], [10, 7, 1, 1], [2, 8, 8, 1],
  ]
  return (
    <svg aria-hidden="true" viewBox="0 0 12 10" width="64" height="54" shapeRendering="crispEdges" fill="currentColor">
      {px.map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} />)}
    </svg>
  )
}

export default async function Home() {
  let email = FALLBACK_EMAIL
  if (isConfigured) {
    try {
      const settings = await client.fetch(getSiteSettingsQuery)
      if (settings?.email) email = settings.email
    } catch { /* use fallback */ }
  }
  const bookCall = `mailto:${email}?subject=${encodeURIComponent('Intro call')}`

  return (
    <div className={`${homeFonts} ${styles.page}`}>
      <div className={styles.wrap}>

        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="/" className={styles.logo}>liz▣purrucker</Link>
          <div className={styles.navLinks}>
            {NAV.map(({ href, label, current }) => (
              <Link key={label} href={href} className={styles.navLink} aria-current={current ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </div>
          <ThemeToggle className={styles.themeBtn} darkIcon="☀" lightIcon="☾" />
          <a href="#contact" className={styles.navCta}>BOOK A CALL ►</a>
        </nav>

        <main>
          {/* ── Hero ── */}
          <section className={styles.hero}>
            <div className={styles.heroCopy}>
              <div className={styles.serial}>
                SERIAL: /LP-001 /FOUNDER-MODE<br />STATUS: ■ ACCEPTING MISSIONS
              </div>
              <h1 className={styles.h1}>IDEA ▸<br />INVESTABLE.</h1>
              <p className={styles.lede}>
                I take non-technical founders from idea to an investable product in months, and set them up to scale without me.
              </p>
              <div className={styles.btnRow}>
                <a href={bookCall} className={styles.btnPrimary}>Book an intro call</a>
                <a href="#initia" className={styles.btnGhost}>&gt; ask_initia()_</a>
              </div>
              <div className={styles.tags}>
                <span className={styles.tagAccent}>✦ CREATIVE TECHNOLOGIST</span>
                <span className={styles.tagPrimary}>FRACTIONAL FOUNDING CTO</span>
              </div>
            </div>

            <div className={styles.heroVisual}>
              <div className={styles.dithCol} aria-hidden="true">
                <div className={`${styles.dithCell} ${styles.d1}`} />
                <div className={`${styles.dithCell} ${styles.d2}`} />
                <div className={`${styles.dithCell} ${styles.d3}`} />
                <div className={`${styles.dithCell} ${styles.d1}`} style={{ opacity: 0.6 }} />
                <div className={`${styles.dithCell} ${styles.d2}`} style={{ opacity: 0.4 }} />
                <div className={`${styles.dithCell} ${styles.d3}`} style={{ opacity: 0.3 }} />
              </div>
              <div id="initia" className={styles.screen}>
                <div className={`${styles.screenLabel} ${styles.tl}`}>INITIA.SYS // ASSEMBLING</div>
                <div className={`${styles.screenLabel} ${styles.tr}`}>● LIVE 3D</div>
                <HeroScene className={styles.heroCanvas} />
                <div className={`${styles.screenLabel} ${styles.bl}`}>SCROLL TO ASSEMBLE ↓ · MOVE TO TILT</div>
                <div className={`${styles.screenLabel} ${styles.br}`}>v.2026</div>
              </div>
            </div>
          </section>

          <div className={styles.circuitTop}><Circuit variant="a" /></div>

          {/* ── Proof ── */}
          <section className={styles.stats} aria-label="Track record">
            {STATS.map(({ value, label }) => (
              <div key={value} className={styles.stat}>
                <div className={styles.statNum}>{value}</div>
                <div className={styles.statLabel}>■ {label}</div>
              </div>
            ))}
          </section>

          {/* ── Method ── */}
          <section id="method" className={styles.section}>
            <div className={styles.sectionHead}>
              <div className={styles.eyebrow}>01 // THE INITIA METHOD</div>
              <h2 className={styles.h2}>Every product begins with an initiation.</h2>
            </div>
            <MethodScene className={styles.methodCanvas} />
            <ol className={styles.phases}>
              {PHASES.map(({ title, text, hot }, i) => (
                <li key={title} className={`${styles.phase} ${hot ? styles.phaseHot : ''}`}>
                  <div className={styles.phaseHead}>[{i + 1}] {title}</div>
                  <div className={styles.phaseBody}>{text}</div>
                </li>
              ))}
            </ol>
          </section>

          {/* ── Work ── */}
          <section id="work" className={styles.section}>
            <div className={styles.sectionHead}>
              <div className={styles.eyebrow}>02 // MISSION LOG</div>
              <h2 className={styles.h2}>Built from zero.</h2>
            </div>
            <div className={styles.cards}>
              {WORK.map(({ name, shot, text }) => (
                <a key={name} href="#" className={`${styles.card} ${styles.tilt}`}>
                  <div className={`${styles.cardShot} ${styles[shot]}`}>
                    <span className={styles.placeholder}>[ {name} SCREENSHOT ]</span>
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardTitle}>{name}</div>
                    <div className={styles.cardText}>{text}</div>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* ── Offer ── */}
          <section id="offer" className={styles.section}>
            <div className={styles.sectionHead}>
              <div className={styles.eyebrow}>03 // CHOOSE YOUR MISSION</div>
              <h2 className={styles.h2}>Two ways in.</h2>
            </div>
            <div className={styles.offers}>
              <div className={`${styles.offer} ${styles.tilt}`}>
                <div className={styles.offerMeta}>2–3 WEEKS · FIXED PRICE · [SPRINT PRICE]</div>
                <h3 className={styles.offerTitle}>Init Sprint</h3>
                <p className={styles.offerText}>
                  MVP scope, a clickable prototype, an experience concept, your architecture, a build roadmap and a pitch slide. Yours to keep, whoever builds it. Sign a partnership within 14 days and €1,500 comes off your first month.
                </p>
              </div>
              <div className={`${styles.offer} ${styles.offerHot} ${styles.tilt}`}>
                <div className={styles.offerMeta}>6–18 MONTHS · CASH + EQUITY, TAILORED TO YOUR STAGE</div>
                <h3 className={styles.offerTitle}>Venture Build Partnership</h3>
                <p className={styles.offerText}>
                  Your fractional founding CTO. I build and launch the product, get you investor-ready and end with a planned Release. Design and mobile available as add-ons.
                </p>
              </div>
            </div>
          </section>

          {/* ── About ── */}
          <section id="about" className={styles.about}>
            <div className={`${styles.portrait} ${styles.d2}`}>
              <span className={styles.placeholder}>[ PORTRAIT, DITHERED ]</span>
            </div>
            <div className={styles.aboutCopy}>
              <div className={styles.eyebrow}>04 // AGENT PROFILE</div>
              <h2 className={`${styles.h2} ${styles.h2About}`}>Builder. Teacher. Creative technologist.</h2>
              <p className={styles.body}>
                I shipped Quouch&apos;s first product on my own and grew with it into co-founder and CTO. I co-founded and built Demi. For five years I taught web development, so I explain tech in a way founders actually understand.
              </p>
              <p className={styles.body}>
                On the side I make installations with TouchDesigner and old CRT TVs at <a href="https://studiopilz.art" className={styles.inlineLink}>Studio Pilz</a>. It&apos;s why the products I build don&apos;t look like everyone else&apos;s.
              </p>
            </div>
          </section>

          {/* ── Why ── */}
          <section className={styles.why}>
            <GlobeScene className={styles.globe} />
            <div className={styles.whyCopy}>
              <div className={styles.eyebrow}>05 // WHY I BUILD</div>
              <h2 className={styles.h2Big}>Let&apos;s build the good timeline.</h2>
              <p className={styles.whyText}>
                I want what we build together to leave people better off than it found them. [YOUR WHY, IN ONE MORE SENTENCE]
              </p>
            </div>
          </section>

          <div className={styles.circuitBottom}><Circuit variant="b" /></div>

          {/* ── Contact ── */}
          <section id="contact" className={styles.contact}>
            <div className={styles.eyebrow}>&gt; INCOMING TRANSMISSION_</div>
            <h2 className={styles.keys} aria-label="Ready to begin?">
              <span className={styles.key} aria-hidden="true">ready</span>
              <span className={`${styles.key} ${styles.keyAccent}`} aria-hidden="true">to</span>
              <span className={styles.key} aria-hidden="true">begin</span>
              <span className={`${styles.key} ${styles.keyPrimary}`} aria-hidden="true"><PixelSmiley /></span>
            </h2>
            <p className={styles.contactText}>Tell me what you&apos;re building. In 30 minutes we&apos;ll know if we&apos;re a fit.</p>
            <a href={bookCall} className={styles.btnAccent}>Book an intro call ►</a>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>© LIZ PURRUCKER · EN · DE · ES</span>
          <span className={styles.footerLinks}>
            <Link href="/impressum">Impressum</Link>
            <Link href="/datenschutz">Datenschutz</Link>
          </span>
        </footer>

      </div>
    </div>
  )
}
