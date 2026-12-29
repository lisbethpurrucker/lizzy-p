import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { GlobeScene } from './_shared/scenes'
import TypedHeadline from './_home/TypedHeadline'
import HeroScreen from './_home/HeroScreen'
import MethodSection from './_home/MethodSection'
import Boot from './_home/Boot'
import ReadyKeys, { SignalSource } from './_home/ReadyKeys'
import { ui, cx, type Dither } from './_shared/ui'
import { CALENDLY_URL } from './_shared/links'
import AskInitiaButton from './_initia/AskInitiaButton'
import Photo from './_shared/Photo'
import PixelSmiley from './_shared/PixelSmiley'
import RichText, { hasText } from './_shared/RichText'
import { fetchSite, homeQuery, type HomeData } from '@/sanity/lib/siteQueries'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Lisbeth Purrucker — Fractional CTO & Creative Technologist',
  description:
    'Good ideas deserve to exist. I turn pre-seed conviction into an investable first product on foundations that scale, then hand it over.',
}

const STATS = [
  { value: '50k', label: 'users on a solo-built MVP' },
  { value: '€500k+', label: 'raised as co-founder & CTO' },
  { value: '3', label: 'products built from zero' },
  { value: '5 yrs', label: 'teaching developers' },
]

const PHASES: { title: string; text?: string; highlight?: boolean }[] = [
  {
    title: 'THRESHOLD',
    text: 'We agree on the problem before any code: a one-page brief, non-goals, and what success and failure look like. Then the Init Sprint turns it into a clickable prototype, an architecture and a build roadmap.',
  },
  {
    title: 'FOUNDATIONS',
    text: 'Design system before screens. Stack, security and data set up properly from the start, so the product stays easy to change as you grow.',
  },
  {
    title: 'BUILD',
    text: 'I build the MVP myself in short cycles, with a plain-language demo every two weeks. Working parts ship fast so you see real progress, and I take extra time on the details that make it feel like yours.',
  },
  {
    title: 'LAUNCH',
    text: 'Real users, real analytics, and a tech story investors take seriously. Every week has time set aside for polishing the small things that separate a real product from a template.',
  },
  {
    title: 'RELEASE ✦',
    text: 'Everything documented, your next engineer or CTO onboarded, the keys in your hands. You keep the workflows I built around the product, so a small team keeps moving without me.',
    highlight: true,
  },
]

const DITHERS: Dither[] = ['dither-1', 'dither-2', 'dither-3']

/* Design placeholders, used until projects are marked "featured" in Sanity */
const WORK_FALLBACK = [
  { title: 'QUOUCH', slug: '', outcomeLine: 'Solo-built MVP to 50k users. Co-founder & CTO, €500k+ raised, €10k MRR.', cover: null },
  { title: 'DEMI', slug: '', outcomeLine: 'Fintech app built from zero as fractional CTO. Now the first Initia client.', cover: null },
  { title: 'ĀERA', slug: '', outcomeLine: 'Corporate breathwork, from concept to a working MVP. [RESULT]', cover: null },
]

type OfferCard = {
  title: string
  meta: string
  text: string
  gets: string[]
  excludes: string[]
  tone: 'plain' | 'primary' | 'hot'
}

const SETUP: OfferCard = {
  title: 'AI Builder Setup',
  meta: '4 SESSIONS · FIXED PRICE · PRE-SEED SANDBOX',
  text: "Testing a thesis before raising and want to build small pieces yourself with AI? We start with a one-page brief of what you're building and why. Then I set up a safe, technically sound foundation so you don't wire in security or architecture traps, and teach you how to use it. Outgrow it, and everything carries over into a Sprint or Partnership.",
  gets: [
    'A one-page brief: the problem and why',
    'Repo and stack starter with auth and data guardrails',
    'Tuned editor and AI instructions, plus workflow helpers',
    'Four recorded working sessions and a handoff checklist',
  ],
  excludes: ['A full custom product build', 'An investor pitch narrative', 'Ongoing support'],
  tone: 'plain',
}

const SPRINT_FALLBACK: OfferCard = {
  title: 'Init Sprint',
  meta: '2–3 WEEKS · FIXED PRICE',
  text: 'For pre-seed founders who need a fundable V1 thesis: not a slide deck pretending to be software, and not a fragile weekend demo. Yours to keep, whoever builds it. Sign a Venture Build Partnership within 14 days and €1,500 comes off your first month.',
  gets: [
    'A one-page brief: problem, non-goals, what success and failure look like',
    "Design system foundations in code: tokens and components built from your brand or your designer's work",
    'A clickable prototype with realistic data from your domain',
    'One hand-crafted signature interaction',
    'An architecture doc: stack, schema, auth, third-party limits',
    'A phased build roadmap',
    'One or two investor-ready product and tech slides',
  ],
  excludes: ['Brand or UI design (available as an add-on)', 'A production-hardened launch for thousands of users (we can scope that as a follow-on)'],
  tone: 'primary',
}

const PARTNERSHIP_FALLBACK: OfferCard = {
  title: 'Venture Build Partnership',
  meta: '6–18 MONTHS · CASH + EQUITY, TAILORED TO YOUR STAGE',
  text: 'Your embedded fractional founding CTO. I build and launch the product with craft baked into the engineering from day one, set up the systems around it so a small team can do a lot, and get you investor-ready. Part of my pay is equity, so I win when you win. It ends with a planned Release. Design and mobile available as add-ons.',
  gets: [
    'An MVP or v1 shipped to production, with CI/CD and monitoring',
    'A living design system and the core frontend and backend code',
    'AI and ops workflows, and founder coaching notes every two weeks',
    'A security and data hygiene pass',
    'The Release pack: decision records, runbooks, an env and secrets guide, and a hiring brief for your next engineer',
  ],
  excludes: ['Brand or UI design (available as an add-on)', 'Unlimited agency-style revisions', 'Open-ended marketing work outside the product'],
  tone: 'hot',
}

const TONE = {
  plain: { card: 'border-line', boot: 'text-dim', meta: 'text-muted', title: 'text-primary', body: '', label: 'text-dim' },
  primary: { card: 'border-primary', boot: 'text-dim', meta: 'text-muted', title: 'text-primary', body: '', label: 'text-dim' },
  hot: { card: 'border-accent bg-panel-hot', boot: 'text-accent', meta: 'text-accent', title: 'text-strong', body: 'text-accent-fg', label: 'text-accent' },
} as const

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

const section = 'flex flex-col gap-8 pb-24'
const sectionHead = 'flex flex-col gap-2'

export default async function Home() {
  const data = await fetchSite<HomeData>(homeQuery)
  const work = data?.work?.length ? data.work : WORK_FALLBACK
  const phases = data?.method?.phases?.length ? data.method.phases : PHASES
  const offers: OfferCard[] = [
    SETUP,
    { ...SPRINT_FALLBACK, ...pick(data?.offers?.sprint) },
    { ...PARTNERSHIP_FALLBACK, ...pick(data?.offers?.partnership) },
  ]
  const about = data?.about

  return (
    <>
      {/* ── Hero ── */}
      <section className="flex flex-wrap items-stretch gap-10 pt-10 pb-[72px]">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col justify-center gap-7">
          <div className="font-term text-xl leading-[1.2] text-dim max-sm:text-lg">
            SERIAL: /LP-001<br />STATUS: ■ TAKING 2–3 FOUNDERS AT A TIME
          </div>
          <TypedHeadline
            headline="Good ideas deserve to exist."
            pitch="Code is cheap now, so I think the real skill now is knowing what's worth building, and then caring enough to make it really good. I'm a fractional founding CTO and creative technologist for non-technical founders. I start with the why, build on foundations that scale, and set up the systems around the product so a tiny team can move."
          />
          <div className="flex flex-wrap gap-3.5">
            <a href={CALENDLY_URL} className={ui.btnPrimary}>Book an intro call</a>
            <AskInitiaButton className={cx(ui.btnGhost, 'cursor-pointer bg-transparent')} />
          </div>
          <div className="flex flex-wrap gap-2.5 font-term text-xl text-on-fill">
            <span className="bg-accent px-2.5 py-0.5">✦ CREATIVE TECHNOLOGIST</span>
            <span className="bg-primary px-2.5 py-0.5">FRACTIONAL FOUNDING CTO</span>
          </div>
        </div>

        <HeroScreen />
      </section>

      <div className="pb-6"><Circuit variant="a" /></div>

      {/* ── Proof ── */}
      <section aria-label="Track record" className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-3 pb-24 max-sm:grid-cols-2 max-sm:gap-2.5">
        {STATS.map(({ value, label }) => (
          <div key={value} className="flex flex-col gap-1.5 border border-line p-5 max-sm:p-3.5">
            <div className="font-code text-[40px] font-bold text-accent max-sm:text-[28px]">{value}</div>
            <div className="font-term text-xl text-muted max-sm:text-base max-sm:leading-tight">■ {label}</div>
          </div>
        ))}
      </section>

      {/* ── You bring the idea ── */}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] items-start gap-10 pb-24">
        <div className="flex flex-col gap-3">
          <div className={ui.eyebrow}>00 // BEFORE ANY CODE</div>
          <h2 className={ui.h2}>Your idea deserves the right first version.</h2>
        </div>
        <div className="flex flex-col gap-[18px]">
          <p className="m-0 font-code text-lg leading-[1.55] text-primary">
            What should you build first? Which stack won&apos;t trap you later? Where does craft actually move the needle, and what can stay simple?
          </p>
          <p className="m-0 text-[17px] leading-[1.65]">
            I&apos;ve been a technical co-founder and a fractional CTO, so I know which of these decisions matter now and which can wait. I care how a product feels, and I know what not to build.
          </p>
        </div>
      </section>

      {/* ── Method ── */}
      <section id="method" className={section}>
        <div className={sectionHead}>
          <div className={ui.eyebrow}>01 // THE INITIA METHOD</div>
          <h2 className={ui.h2}>{data?.method?.heading || 'Every product begins with an initiation.'}</h2>
          <p className="m-0 max-w-[720px] text-lg leading-[1.55]">
            It starts with one page we agree on: the problem, who has it, and what good looks like. Then five stages, from that first page to the Release.
          </p>
        </div>
        <MethodSection phases={phases} />
      </section>

      {/* ── Work ── */}
      <section id="work" className={section}>
        <div className={sectionHead}>
          <div className={ui.eyebrow}>02 // MISSION LOG</div>
          <h2 className={ui.h2}>Built from zero.</h2>
          <p className="m-0 text-lg leading-[1.55]">Products I built myself, as the founder&apos;s technical partner.</p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4">
          {work.map(({ title, slug, outcomeLine, cover }, i) => (
            <a
              key={title}
              href={slug ? `/work/${slug}` : '#'}
              className="group tilt flex flex-col border border-line text-fg hover:text-fg"
            >
              <Photo
                image={cover}
                alt=""
                label={`${title.toUpperCase()} SCREENSHOT`}
                dither={DITHERS[i % 3]}
                sizes="(max-width: 700px) 100vw, 400px"
                className="scan-reveal h-[200px] border-0"
                mockups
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
          <h2 className={ui.h2}>Three ways in.</h2>
          <p className="m-0 text-lg leading-[1.55] italic">I work with two or three founders at a time.</p>
        </div>
        <Boot className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] items-start gap-4">
          {offers.map((o, k) => {
            const t = TONE[o.tone]
            const i = k * 6
            const list = 'm-0 flex list-none flex-col gap-1.5 p-0 text-[15px] leading-[1.5]'
            return (
              <div key={o.title} className={cx('tilt flex flex-col gap-3.5 border p-7 max-sm:p-5', t.card)}>
                <div className={cx('boot-line font-term text-lg', t.boot)} style={bootStep(i)} aria-hidden="true">
                  &gt; BOOT MISSION_0{k + 1} ........ [OK]
                </div>
                <div className={cx('boot-line font-term text-xl', t.meta)} style={bootStep(i + 1)}>{o.meta}</div>
                <h3 className={cx('boot-line m-0 font-code text-[30px] leading-[1.15] font-bold', t.title)} style={bootStep(i + 2)}>{o.title}</h3>
                <p className={cx('boot-line m-0 text-base leading-[1.6]', t.body)} style={bootStep(i + 3)}>{o.text}</p>
                <div className="boot-line flex flex-col gap-2 border-t border-dashed border-line pt-3.5" style={bootStep(i + 4)}>
                  <div className={cx('font-term text-lg', t.label)}>WHAT YOU GET</div>
                  <ul className={cx(list, t.body)}>
                    {o.gets.map((g) => (
                      <li key={g} className="grid grid-cols-[16px_1fr] gap-1.5"><span aria-hidden="true" className="text-accent">■</span>{g}</li>
                    ))}
                  </ul>
                </div>
                <div className="boot-line flex flex-col gap-2" style={bootStep(i + 5)}>
                  <div className={cx('font-term text-lg', t.label)}>NOT INCLUDED</div>
                  <ul className={cx(list, 'text-muted')}>
                    {o.excludes.map((x) => (
                      <li key={x} className="grid grid-cols-[16px_1fr] gap-1.5"><span aria-hidden="true">□</span>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )
          })}
        </Boot>
      </section>

      {/* ── About ── */}
      <section id="about" className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-start gap-10 pb-24">
        <Photo
          image={about?.aboutPortrait}
          alt="Lisbeth Purrucker"
          label="PORTRAIT, DITHERED"
          sizes="(max-width: 700px) 100vw, 600px"
          className="h-[400px]"
        />
        <div className="flex flex-col gap-[18px]">
          <div className={ui.eyebrow}>04 // WHO YOU&apos;RE WORKING WITH</div>
          <h2 className={cx(ui.h2Base, 'tracking-[0.01em] text-[length:clamp(40px,5vw,56px)]')}>
            {about?.aboutHeading || 'Builder. Teacher. Creative technologist.'}
          </h2>
          {hasText(about?.aboutBody) ? (
            <RichText value={about?.aboutBody} className="flex flex-col gap-[18px]" />
          ) : (
            <>
              <p className="m-0 text-[17px] leading-[1.65]">
                I&apos;ve been a technical co-founder and a fractional CTO. I shipped Quouch&apos;s first product on my own and grew with it into co-founder and CTO. As fractional CTO, I built Demi from zero.
              </p>
              <p className="m-0 text-[17px] leading-[1.65]">
                The person on your intro call is the person building your product. No account managers, no hand-offs to a junior team.
              </p>
              <p className="m-0 text-[17px] leading-[1.65]">
                I understand what happens underneath the abstractions, and I&apos;ve rebuilt how I work around AI. I design the architecture myself. AI does much of the typing, inside the rules, reviews and tests I set up for every product. That&apos;s how one person ships like a small team.
              </p>
              <p className="m-0 text-[17px] leading-[1.65]">
                For five years I taught web development, so I explain tech in a way founders actually understand. When I&apos;m not building products, I make interactive installations with CRT TVs and TouchDesigner at{' '}
                <a href="https://studiopilz.art" className="underline">Studio Pilz</a>, wrangling latency, constraints and how things feel. That same obsession with how software <em>feels</em> shows up in the apps I build.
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
          <h2 className="m-0 font-poster text-[length:clamp(40px,4.6vw,64px)] font-normal leading-[0.98] uppercase text-accent">
            Most technical partners show up after the narrative is set.
          </h2>
          <p className="m-0 max-w-[520px] text-[19px] leading-[1.6]">
            I like the start: when it&apos;s still a sharp argument, a rough sketch, and a chance to build something people actually want to use.
          </p>
        </div>
      </section>

      <SignalSource className="pb-2"><Circuit variant="b" /></SignalSource>

      {/* ── Contact ── */}
      <section id="contact" className="flex flex-col items-center gap-6 border-t border-dashed border-line py-20 text-center">
        <div className={ui.eyebrow}>&gt; INCOMING TRANSMISSION_</div>
        <ReadyKeys smiley={<PixelSmiley />} />
        <p className="m-0 max-w-[660px] text-[19px] leading-[1.55]">
          Tell me what you&apos;re building. In 30 minutes we&apos;ll know if we&apos;re a fit.
          <br />
          I take on two or three founders at a time, so let&apos;s talk early.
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

/** Boot order for the offer cards' lines: card by card, left to right. */
function bootStep(i: number) {
  return { '--i': i } as CSSProperties
}
