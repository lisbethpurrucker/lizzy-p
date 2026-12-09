import type { Metadata } from 'next'
import { ui, cx, type Dither } from '../_shared/ui'
import Photo from '../_shared/Photo'
import AskInitiaButton from '../_initia/AskInitiaButton'
import { fetchSite, aboutQuery, type AboutData } from '@/sanity/lib/siteQueries'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'About — Liz Purrucker',
  description: 'Creative technologist and fractional founding CTO. Sport, finance, teaching, art, and how it all ends up in the work.',
}

const STATS = [
  { value: '3', label: 'languages: German, English, Spanish' },
  { value: '4', label: 'countries lived in' },
  { value: '7', label: 'continents travelled' },
  { value: '5 yrs', label: 'teaching developers' },
]

const PATH: { year: string; title: string; text: string }[] = [
  { year: '[YEAR]', title: 'Sports university', text: 'Passed its one-day entrance test of 20 disciplines and earned my degree in sport.' },
  { year: '[YEAR]', title: 'Berlin, finance', text: 'Right hand to the CEO of a fast-growing travel startup. Watching him build made me want to build my own company.' },
  { year: '2020', title: 'Career change into tech', text: 'Le Wagon bootcamp, then back to the same startup as a developer. An OG dot-com developer there taught me to love the web.' },
  { year: '[YEAR]–2026', title: 'Teaching at Le Wagon', text: 'Hired straight from student to teacher. About five years of teaching people to code.' },
  { year: '[YEAR]–2025', title: 'Quouch', text: 'Shipped the MVP solo, grew into co-founder and CTO. 50k users, €500k+ raised, €10k MRR.' },
  { year: '[YEAR]–now', title: 'Demi', text: 'Co-founded and built a fintech app for women from zero. Now the first Initia client.' },
  { year: '2025–now', title: 'Studio Pilz', text: 'Installations with CRT TVs and TouchDesigner, together with Liam. Chosen as the art installation for the biggest theme camp at Afrikaburn.' },
  { year: '2026', title: 'Independent', text: 'Fractional founding CTO for non-technical founders, from idea to Release.' },
]

const BELIEFS = [
  { title: 'EXPANSION', text: 'My one life principle. I do my best work right at the edge of what I know, and I look for rooms that stretch me.' },
  { title: 'BUILD TO RELEASE', text: 'A good partner makes herself unnecessary. Everything I build is documented and handed over, so founders never depend on me.' },
  { title: 'TECH AS CRAFT', text: 'Working code is the minimum. I care about how a product feels, the moment people remember.' },
]

const OFF_CLOCK: { photo: string; title: string; text: string; dither: Dither }[] = [
  { photo: 'YOGA PHOTO', title: 'Yin yoga', text: 'I facilitate yin yoga: slow, quiet, the opposite of shipping.', dither: 'dither-2' },
  { photo: 'FILM PHOTO', title: 'Film photography', text: 'I document my life and the people in it on film.', dither: 'dither-1' },
  { photo: 'ESSAY IMAGE', title: 'Writing', text: 'Essays on critical sidequest, about money, bodies and creativity.', dither: 'dither-3' },
  { photo: 'TRAVEL PHOTO', title: 'Languages & travel', text: 'Spanish from zero to fluent in six months. Every continent, so far.', dither: 'dither-2' },
  { photo: 'CAMP PHOTO', title: 'Giving back', text: 'Taught girls aged 6–10 the basics of web development at summer camps.', dither: 'dither-1' },
  { photo: 'INSTALLATION PHOTO', title: 'Studio Pilz', text: 'CRT installations for festivals and rooms, with Liam.', dither: 'dither-3' },
]

const LINKEDIN_FALLBACK = 'https://www.linkedin.com/in/lisbethpurrucker/'

export default async function About() {
  const data = await fetchSite<AboutData>(aboutQuery)

  return (
    <>
      {/* ── Hero ── */}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(400px,100%),1fr))] items-center gap-12 pt-16 pb-16">
        <div className="flex flex-col gap-5">
          <div className={ui.eyebrow}>/ABOUT // AGENT PROFILE</div>
          <h1 className={cx(ui.pageTitle, 'text-[length:clamp(72px,9vw,136px)]')}>HI, I&apos;M LIZ.</h1>
          <p className="m-0 max-w-[560px] text-xl leading-[1.55]">
            A German creative technologist and fractional founding CTO. I take non-technical founders from idea to an investable product, and I make the products feel like something.
          </p>
          <p className="m-0 max-w-[560px] text-base leading-[1.65]">
            I didn&apos;t start in tech. I studied sport, worked in finance, then learned to code, and never stopped. Somewhere along the way I started building installations out of old CRT TVs. It all ends up in the work.
          </p>
        </div>
        <figure className="group m-0 border border-primary bg-panel">
          <figcaption className="flex justify-between border-b border-dashed border-line px-3 py-2 font-term text-lg">
            <span className="text-muted">liz_portrait.jpg</span>
            <span className="text-accent">● DITHERED</span>
          </figcaption>
          <div className="p-2.5">
            <Photo
              image={data?.portrait ?? null}
              alt="Liz Purrucker"
              label="PORTRAIT"
              dither="dither-1"
              sizes="(max-width: 900px) 100vw, 600px"
              priority
              className="scan-reveal h-[420px] max-sm:h-[340px]"
            />
          </div>
        </figure>
      </section>

      {/* ── Numbers ── */}
      <section aria-label="In numbers" className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-3 pb-24">
        {STATS.map(({ value, label }) => (
          <div key={label} className="flex flex-col gap-2 border border-line p-5">
            <div className="font-poster text-[52px] leading-none text-accent">{value}</div>
            <div className="font-term text-xl text-muted">■ {label}</div>
          </div>
        ))}
      </section>

      {/* ── Path ── */}
      <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-12 pb-24 max-md:grid-cols-1">
        <div className="flex flex-col gap-4">
          <div className={ui.eyebrow}>01 // PATH.LOG</div>
          <h2 className={ui.h2}>How I got here</h2>
          <p className="m-0 max-w-[380px] text-base leading-[1.6]">
            Not a straight line. Every turn added something founders now get from me: discipline from sport, numbers from finance, patience from teaching, taste from art.
          </p>
        </div>
        <ol className="m-0 list-none p-0">
          {PATH.map(({ year, title, text }, i) => {
            const last = i === PATH.length - 1
            return (
              <li key={title} className="relative grid grid-cols-[150px_1fr] gap-6 pb-9 pl-9 max-sm:grid-cols-1 max-sm:gap-1.5">
                {/* the line and its node */}
                {!last && <span aria-hidden="true" className="absolute top-4 bottom-0 left-[7px] w-px bg-primary/60" />}
                <span
                  aria-hidden="true"
                  className={cx('absolute top-1 left-0 size-[15px] border-2', last ? 'border-accent bg-accent' : 'border-primary bg-ground')}
                />
                <span className="font-term text-lg text-muted">{year}</span>
                <div className="flex flex-col gap-1.5">
                  <h3 className={cx('m-0 font-code text-xl font-bold', last ? 'text-accent' : 'text-primary')}>{title}</h3>
                  <p className="m-0 text-base leading-[1.55]">{text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* ── Beliefs ── */}
      <section className="flex flex-col gap-6 pb-24">
        <div className={ui.eyebrow}>02 // WHAT I BELIEVE</div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-3">
          {BELIEFS.map(({ title, text }) => (
            <div key={title} className="flex flex-col gap-3 border border-line bg-panel p-5">
              <div className="font-term text-xl text-accent">✦ {title}</div>
              <p className="m-0 text-base leading-[1.6]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Off the clock ── */}
      <section className="flex flex-col gap-6 pb-24">
        <div className="flex flex-col gap-2">
          <div className={ui.eyebrow}>03 // OFF THE CLOCK</div>
          <h2 className={ui.h2}>The rest of me</h2>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-x-4 gap-y-8">
          {OFF_CLOCK.map(({ photo, title, text, dither }) => (
            <div key={title} className="flex flex-col gap-3">
              <Photo image={null} alt="" label={photo} dither={dither} sizes="300px" className="h-[180px]" />
              <h3 className="m-0 font-code text-xl font-bold text-primary">{title}</h3>
              <p className="m-0 text-[15px] leading-[1.55]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Open to ── */}
      <section className="mb-24 flex flex-wrap items-center justify-between gap-6 border border-accent bg-panel-hot p-7 max-sm:p-5">
        <div className="flex max-w-[520px] flex-col gap-3">
          <div className="font-code font-bold text-accent">
            &gt; open_to(collaboration)<span className="cursor-blink">_</span>
          </div>
          <p className="m-0 font-code text-[22px] leading-[1.4] text-strong max-sm:text-lg">Building something? Let&apos;s see if we&apos;re a fit.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <AskInitiaButton className={cx(ui.btnAccent, 'cursor-pointer border-0')}>Ask Initia ►</AskInitiaButton>
          {data?.cvUrl && (
            <a href={`${data.cvUrl}?dl=`} className="inline-flex min-h-[52px] items-center border border-primary px-[26px] font-code font-bold text-primary hover:text-primary">
              Download CV [PDF]
            </a>
          )}
          <a
            href={data?.linkedin || LINKEDIN_FALLBACK}
            className="inline-flex min-h-[52px] items-center border border-line px-[26px] font-code font-bold text-strong hover:text-strong"
          >
            LinkedIn ↗
          </a>
        </div>
      </section>
    </>
  )
}
