import { HeroScene, MethodScene, GlobeScene } from './_shared/scenes'
import { ui, cx, type Dither } from './_shared/ui'
import { CALENDLY_URL } from './_shared/links'
import AskInitiaButton from './_initia/AskInitiaButton'
import Photo from './_shared/Photo'
import RichText, { hasText } from './_shared/RichText'
import { fetchSite, homeQuery, type HomeData } from '@/sanity/lib/siteQueries'

export const revalidate = 60

const STATS = [
  { value: '50k', label: 'users on a solo-built MVP' },
  { value: '€500k+', label: 'raised as co-founder & CTO' },
  { value: '3', label: 'products built from zero' },
  { value: '5 yrs', label: 'teaching developers' },
]

const PHASES: { title: string; text?: string; highlight?: boolean }[] = [
  { title: 'THRESHOLD', text: 'The Init Sprint: scope, prototype, architecture and a roadmap in 2–3 weeks.' },
  { title: 'FOUNDATIONS', text: 'Stack, security and data set up properly, so nothing gets rebuilt.' },
  { title: 'BUILD', text: 'The MVP in short cycles. A demo every two weeks, in plain language.' },
  { title: 'LAUNCH', text: 'Real users, analytics and a tech story investors take seriously.' },
  { title: 'RELEASE ✦', text: 'Everything documented, your next engineer or CTO onboarded, keys handed over.', highlight: true },
]

const DITHERS: Dither[] = ['dither-1', 'dither-2', 'dither-3']

/* Design placeholders, used until projects are marked "featured" in Sanity */
const WORK_FALLBACK = [
  { title: 'QUOUCH', slug: '', outcomeLine: 'Solo-built MVP to 50k users. Co-founder & CTO, €500k+ raised, €10k MRR.', cover: null },
  { title: 'DEMI', slug: '', outcomeLine: 'Fintech app built from zero as co-founder & CTO. Now the first Initia client.', cover: null },
  { title: 'ĀERA', slug: '', outcomeLine: 'Corporate breathwork, from concept to a working MVP. [RESULT]', cover: null },
]

const SPRINT_FALLBACK = {
  title: 'Init Sprint',
  meta: '2–3 WEEKS · FIXED PRICE · [SPRINT PRICE]',
  text: 'MVP scope, a clickable prototype, an experience concept, your architecture, a build roadmap and a pitch slide. Yours to keep, whoever builds it. Sign a partnership within 14 days and €1,500 comes off your first month.',
}
const PARTNERSHIP_FALLBACK = {
  title: 'Venture Build Partnership',
  meta: '6–18 MONTHS · CASH + EQUITY, TAILORED TO YOUR STAGE',
  text: 'Your fractional founding CTO. I build and launch the product, get you investor-ready and end with a planned Release. Design and mobile available as add-ons.',
}

/* Circuit traces: tracks with signals travelling along them. */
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
    <svg className="block h-[120px] w-full" aria-hidden="true" viewBox="0 0 1200 120" preserveAspectRatio="xMidYMid slice">
      <g className="circuit-traces">{paths.map((d) => <path key={d} d={d} />)}</g>
      <g className="circuit-signals">{paths.map((d) => <path key={d} d={d} />)}</g>
      <g className="circuit-nodes">{NODES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6" />)}</g>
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

const screenLabel = 'absolute font-term text-lg max-sm:text-base'
const key = [
  'inline-flex h-[120px] min-w-[120px] items-center justify-center border-2 px-6 font-term text-[54px] leading-none',
  'transition-[translate,box-shadow] duration-[120ms] ease-out motion-reduce:transition-none',
  'hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 active:shadow-none',
  'max-sm:h-24 max-sm:min-w-24 max-sm:px-[18px] max-sm:text-[44px]',
].join(' ')
const keyPlain =
  'border-primary bg-panel key-dots text-primary shadow-[8px_8px_0_var(--site-primary)] hover:shadow-[4px_4px_0_var(--site-primary)]'
const keyAccent =
  'border-accent bg-accent text-on-fill shadow-[8px_8px_0_var(--site-primary)] hover:shadow-[4px_4px_0_var(--site-primary)]'
const keyPrimary =
  'border-primary bg-primary text-on-fill shadow-[8px_8px_0_var(--site-accent)] hover:shadow-[4px_4px_0_var(--site-accent)]'

const section = 'flex flex-col gap-8 pb-24'
const sectionHead = 'flex flex-col gap-2'

export default async function Home() {
  const data = await fetchSite<HomeData>(homeQuery)
  const work = data?.work?.length ? data.work : WORK_FALLBACK
  const phases = data?.method?.phases?.length ? data.method.phases : PHASES
  const sprint = { ...SPRINT_FALLBACK, ...pick(data?.offers?.sprint) }
  const partnership = { ...PARTNERSHIP_FALLBACK, ...pick(data?.offers?.partnership) }
  const about = data?.about

  return (
    <>
      {/* ── Hero ── */}
      <section className="flex flex-wrap items-stretch gap-10 pt-10 pb-[72px]">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col justify-center gap-7">
          <div className="font-term text-xl leading-[1.2] text-dim">
            SERIAL: /LP-001 /FOUNDER-MODE<br />STATUS: ■ ACCEPTING MISSIONS
          </div>
          <h1 className="m-0 font-poster text-[length:clamp(60px,8vw,112px)] font-normal leading-[0.92] text-accent">
            IDEA ▸<br />INVESTABLE.
          </h1>
          <p className="m-0 max-w-[540px] text-[21px] leading-[1.5]">
            I take non-technical founders from idea to an investable product in months, and set them up to scale without me.
          </p>
          <div className="flex flex-wrap gap-3.5">
            <a href={CALENDLY_URL} className={ui.btnPrimary}>Book an intro call</a>
            <AskInitiaButton className={cx(ui.btnGhost, 'cursor-pointer bg-transparent')} />
          </div>
          <div className="flex flex-wrap gap-2.5 font-term text-xl text-on-fill">
            <span className="bg-accent px-2.5 py-0.5">✦ CREATIVE TECHNOLOGIST</span>
            <span className="bg-primary px-2.5 py-0.5">FRACTIONAL FOUNDING CTO</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_520px] gap-3">
          <div className="flex w-11 shrink-0 flex-col gap-3 max-sm:hidden" aria-hidden="true">
            <div className="h-11 border border-line dither-1" />
            <div className="h-11 border border-line dither-2" />
            <div className="h-11 border border-line dither-3" />
            <div className="h-11 border border-line dither-1 opacity-60" />
            <div className="h-11 border border-line dither-2 opacity-40" />
            <div className="h-11 border border-line dither-3 opacity-30" />
          </div>
          <div id="initia" className="relative min-h-[520px] flex-1 border border-primary bg-panel screen-grid max-sm:min-h-[420px]">
            <div className={cx(screenLabel, 'top-2.5 left-3 text-dim')}>INITIA.SYS // ASSEMBLING</div>
            <div className={cx(screenLabel, 'top-2.5 right-3 text-accent')}>● LIVE 3D</div>
            <HeroScene className="absolute inset-x-0 top-9 block h-[calc(100%-72px)] w-full cursor-crosshair" />
            <div className={cx(screenLabel, 'bottom-2.5 left-3 text-dim')}>
              SCROLL TO ASSEMBLE ↓<span className="pointer-coarse:hidden"> · MOVE TO TILT</span>
            </div>
            <div className={cx(screenLabel, 'right-3 bottom-2.5 text-dim max-sm:hidden')}>v.2026</div>
          </div>
        </div>
      </section>

      <div className="pb-6"><Circuit variant="a" /></div>

      {/* ── Proof ── */}
      <section aria-label="Track record" className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-3 pb-24">
        {STATS.map(({ value, label }) => (
          <div key={value} className="flex flex-col gap-1.5 border border-line p-5">
            <div className="font-code text-[40px] font-bold text-accent">{value}</div>
            <div className="font-term text-xl text-muted">■ {label}</div>
          </div>
        ))}
      </section>

      {/* ── Method ── */}
      <section id="method" className={section}>
        <div className={sectionHead}>
          <div className={ui.eyebrow}>01 // THE INITIA METHOD</div>
          <h2 className={ui.h2}>{data?.method?.heading || 'Every product begins with an initiation.'}</h2>
        </div>
        <MethodScene className="block h-[190px] w-full border border-line" />
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3 p-0">
          {phases.map(({ title, text, highlight: hot }, i) => (
            <li key={title} className={cx('border', hot ? 'border-accent bg-panel-hot' : 'border-line bg-panel')}>
              <div className={cx('border-b border-dashed px-3 py-2 font-term text-xl', hot ? 'border-accent text-accent' : 'border-line text-muted')}>
                [{i + 1}] {title}
              </div>
              <div className={cx('px-3 py-3.5 text-[15px] leading-[1.5]', hot && 'text-accent-fg')}>{text}</div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Work ── */}
      <section id="work" className={section}>
        <div className={sectionHead}>
          <div className={ui.eyebrow}>02 // MISSION LOG</div>
          <h2 className={ui.h2}>Built from zero.</h2>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4">
          {work.map(({ title, slug, outcomeLine, cover }, i) => (
            <a
              key={title}
              href={slug ? `/work/${slug}` : '#'}
              className="tilt flex flex-col border border-line text-fg hover:text-fg"
            >
              <Photo
                image={cover}
                alt=""
                label={`${title.toUpperCase()} SCREENSHOT`}
                dither={DITHERS[i % 3]}
                sizes="(max-width: 700px) 100vw, 400px"
                className="h-[200px] border-0"
              />
              <div className="flex flex-col gap-2 p-4">
                <div className="font-code text-[26px] font-bold text-primary uppercase">{title}</div>
                {outcomeLine && <div className="text-[15px] leading-[1.5]">{outcomeLine}</div>}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── Offer ── */}
      <section id="offer" className={section}>
        <div className={sectionHead}>
          <div className={ui.eyebrow}>03 // CHOOSE YOUR MISSION</div>
          <h2 className={ui.h2}>Two ways in.</h2>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-4">
          <div className="tilt flex flex-col gap-3.5 border border-primary p-7">
            <div className="font-term text-xl text-muted">{sprint.meta}</div>
            <h3 className="m-0 font-code text-[30px] font-bold text-primary">{sprint.title}</h3>
            <p className="m-0 text-base leading-[1.6]">{sprint.text}</p>
          </div>
          <div className="tilt flex flex-col gap-3.5 border border-accent bg-panel-hot p-7">
            <div className="font-term text-xl text-accent">{partnership.meta}</div>
            <h3 className="m-0 font-code text-[30px] font-bold text-strong">{partnership.title}</h3>
            <p className="m-0 text-base leading-[1.6] text-accent-fg">{partnership.text}</p>
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-start gap-10 pb-24">
        <Photo
          image={about?.aboutPortrait}
          alt="Liz Purrucker"
          label="PORTRAIT, DITHERED"
          sizes="(max-width: 700px) 100vw, 600px"
          className="h-[400px]"
        />
        <div className="flex flex-col gap-[18px]">
          <div className={ui.eyebrow}>04 // AGENT PROFILE</div>
          <h2 className={cx(ui.h2Base, 'tracking-[0.01em] text-[length:clamp(40px,5vw,56px)]')}>
            {about?.aboutHeading || 'Builder. Teacher. Creative technologist.'}
          </h2>
          {hasText(about?.aboutBody) ? (
            <RichText value={about?.aboutBody} className="flex flex-col gap-[18px]" />
          ) : (
            <>
              <p className="m-0 text-[17px] leading-[1.65]">
                I shipped Quouch&apos;s first product on my own and grew with it into co-founder and CTO. I co-founded and built Demi. For five years I taught web development, so I explain tech in a way founders actually understand.
              </p>
              <p className="m-0 text-[17px] leading-[1.65]">
                On the side I make installations with TouchDesigner and old CRT TVs at{' '}
                <a href="https://studiopilz.art" className="underline">Studio Pilz</a>. It&apos;s why the products I build don&apos;t look like everyone else&apos;s.
              </p>
            </>
          )}
        </div>
      </section>

      {/* ── Why ── */}
      <section className="flex flex-wrap items-center gap-10 pt-6 pb-[72px]">
        <GlobeScene className="block h-[460px] min-w-0 flex-[1_1_440px] max-sm:h-[340px]" />
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[18px]">
          <div className={ui.eyebrow}>05 // WHY I BUILD</div>
          <h2 className="m-0 font-poster text-[length:clamp(56px,6vw,88px)] font-normal leading-[0.95] uppercase text-accent">
            Let&apos;s build the good timeline.
          </h2>
          <p className="m-0 max-w-[520px] text-[19px] leading-[1.6]">
            I want what we build together to leave people better off than it found them. [YOUR WHY, IN ONE MORE SENTENCE]
          </p>
        </div>
      </section>

      <div className="pb-2"><Circuit variant="b" /></div>

      {/* ── Contact ── */}
      <section id="contact" className="flex flex-col items-center gap-6 border-t border-dashed border-line py-20 text-center">
        <div className={ui.eyebrow}>&gt; INCOMING TRANSMISSION_</div>
        <h2 className="mt-4 mb-2 flex flex-wrap justify-center gap-[18px] font-normal" aria-label="Ready to begin?">
          <span className={cx(key, keyPlain)} aria-hidden="true">ready</span>
          <span className={cx(key, keyAccent)} aria-hidden="true">to</span>
          <span className={cx(key, keyPlain)} aria-hidden="true">begin</span>
          <span className={cx(key, keyPrimary)} aria-hidden="true"><PixelSmiley /></span>
        </h2>
        <p className="m-0 max-w-[560px] text-[19px] leading-[1.55]">
          Tell me what you&apos;re building. In 30 minutes we&apos;ll know if we&apos;re a fit.
        </p>
        <a href={CALENDLY_URL} className={ui.btnAccent}>Book an intro call ►</a>
      </section>
    </>
  )
}

/** Only the offer fields that are actually filled in, so empty ones keep the fallback text. */
function pick(o?: { title?: string; meta?: string; text?: string } | null) {
  return Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => typeof v === 'string' && v.trim()))
}
