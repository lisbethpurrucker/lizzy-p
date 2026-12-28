import type { Metadata } from 'next'
import { ui, cx, type Dither } from '../_shared/ui'
import Photo from '../_shared/Photo'
import AskInitiaButton from '../_initia/AskInitiaButton'
import { INSTAGRAM_URL, LINKEDIN_URL } from '../_shared/links'
import { fetchSite, aboutQuery, type AboutData } from '@/sanity/lib/siteQueries'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'About Lisbeth Purrucker',
  description: 'Technical co-founder twice, teacher for five years, creative technologist.',
}

const PATH: { year: string; title: string; text: string }[] = [
  { year: '[YEAR]', title: 'Sports university', text: 'Passed its one-day entrance test of 20 disciplines and earned my degree in sport.' },
  { year: '[YEAR]', title: 'Berlin, finance', text: 'Right hand to the CEO of a fast-growing travel startup.' },
  { year: '2020', title: 'Career change into tech', text: 'Le Wagon bootcamp, then back to the same startup as a developer.' },
  { year: '[YEAR]–2026', title: 'Teaching at Le Wagon', text: 'Hired straight from student to teacher. About five years of teaching people to code.' },
  { year: '[YEAR]–2025', title: 'Quouch', text: 'Shipped the MVP solo, grew into co-founder and CTO. 50k users, €500k+ raised, €10k MRR.' },
  { year: '[YEAR]–now', title: 'Demi', text: 'Co-founded and built a fintech app for women from zero. Now the first Initia client.' },
  { year: '2025–now', title: 'Studio Pilz', text: 'Installations with CRT TVs and TouchDesigner, together with Liam. Chosen as the art installation for the biggest theme camp at Afrikaburn.' },
  { year: '2026', title: 'Independent', text: 'Fractional CTO for non-technical founders, from idea to Release.' },
]

const BELIEFS = [
  { title: 'EXPANSION', text: 'My one life principle. I do my best work right at the edge of what I know, and I look for rooms that stretch me.' },
  { title: 'SCOPE IS STRATEGY', text: 'Saying no to 80% of the feature list is how an MVP survives.' },
  { title: 'BUILD TO RELEASE', text: "You shouldn't need me on payroll forever. I document the stack, write down the trade-offs, and hand over a codebase another engineer can actually run." },
  { title: 'ARCHITECTURE FIRST', text: 'I design the architecture myself. AI does much of the typing, inside the rules, reviews and tests I set up for every product. That’s how one person ships like a small team.' },
]

const OFF_CLOCK: { photo: string; title: string; text: string; dither: Dither }[] = [
  { photo: 'YOGA PHOTO', title: 'Yin yoga', text: 'I facilitate yin yoga: slow, quiet, the opposite of shipping.', dither: 'dither-2' },
  { photo: 'FILM PHOTO', title: 'Film photography', text: 'I document my life and the people in it on film.', dither: 'dither-1' },
  { photo: 'ESSAY IMAGE', title: 'Writing', text: 'Personal essays on critical sidequest, about money, bodies and creativity.', dither: 'dither-3' },
  { photo: 'TRAVEL PHOTO', title: 'Languages & travel', text: 'Spanish from zero to fluent in six months. Every continent, so far.', dither: 'dither-2' },
  { photo: 'CAMP PHOTO', title: 'Giving back', text: 'Taught girls aged 6–10 the basics of web development at summer camps.', dither: 'dither-1' },
  { photo: 'INSTALLATION PHOTO', title: 'Studio Pilz', text: 'Art with technology: CRT installations for festivals and rooms, with Liam.', dither: 'dither-3' },
]


export default async function About() {
  const data = await fetchSite<AboutData>(aboutQuery)

  return (
    <>
      {/* ── Hero ── */}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(400px,100%),1fr))] items-center gap-12 pt-16 pb-24">
        <div className="flex flex-col gap-5">
          <div className={ui.eyebrow}>/ABOUT // BACKGROUND</div>
          <h1 className={cx(ui.pageTitle, 'text-[length:clamp(72px,9vw,136px)]')}>HI, I&apos;M LISBETH.</h1>
          <p className="m-0 max-w-[560px] text-xl leading-[1.55]">
            You can go from thought to software in a weekend now. Most teams use that speed to ship the wrong thing faster. I think the real skill now is knowing what&apos;s worth building, and then caring enough to make it really good.
          </p>
          <p className="m-0 max-w-[560px] text-base leading-[1.65]">
            I like to start with the why. I&apos;ve been the technical co-founder twice, and now I work as a fractional CTO and creative technologist for pre-seed founders. I build the product with them on foundations that can scale, with enough product taste that their V1 doesn&apos;t look like a template, and set up the systems around it so a tiny team can get a lot done. Then I hand it over, and it keeps running without me.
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
              alt="Lisbeth Purrucker"
              label="PORTRAIT"
              dither="dither-1"
              sizes="(max-width: 900px) 100vw, 600px"
              priority
              className="scan-reveal h-[420px] max-sm:h-[340px]"
            />
          </div>
        </figure>
      </section>

      {/* ── Path ── */}
      <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-12 pb-24 max-md:grid-cols-1">
        <div className="flex flex-col gap-4">
          <div className={ui.eyebrow}>01 // PATH.LOG</div>
          <h2 className={ui.h2}>How I got here</h2>
          <p className="m-0 max-w-[380px] text-base leading-[1.6]">
            A sideways path: sport for endurance, finance for unit economics, five years of teaching for plain English, art for taste.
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

      {/* ── Why tech ── */}
      <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-12 pb-24 max-md:grid-cols-1">
        <div className="flex flex-col gap-4">
          <div className={ui.eyebrow}>02 // WHY TECH</div>
          <div className="flex flex-col gap-1 border border-accent bg-panel-hot p-5">
            <div className="font-poster text-[64px] leading-none text-accent">1.1%</div>
            <div className="font-term text-xl text-accent-fg">■ of US venture funding went to all-female founding teams in 2025</div>
            <div className="font-term text-base text-muted">PitchBook, via Inc.</div>
          </div>
        </div>
        <div className="flex flex-col gap-[18px]">
          <p className="m-0 text-[19px] leading-[1.6]">
            Choosing the boys&apos; club has become a recurring theme for me—sports, finance, and now tech. At first it wasn&apos;t conscious, until it was.
          </p>
          <p className="m-0 font-code text-lg leading-[1.55] text-strong">
            If software is setting the default for how people live and get funded, more women have to be in the room building it—not just reacting to it.
          </p>
          <p className="m-0 text-[19px] leading-[1.6]">
            Companies founded entirely by women received about 1.1% of US venture funding in 2025 (PitchBook via Inc.), and no one can make that number sound right.
          </p>
        </div>
      </section>

      {/* ── Beliefs ── */}
      <section className="flex flex-col gap-6 pb-24">
        <div className={ui.eyebrow}>03 // WHAT I BELIEVE</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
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
          <div className={ui.eyebrow}>04 // OFF THE CLOCK</div>
          <h2 className={ui.h2}>The rest of me</h2>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-x-4 gap-y-8 max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:gap-y-6">
          {OFF_CLOCK.map(({ photo, title, text, dither }) => (
            <div key={title} className="flex flex-col gap-3">
              <Photo image={null} alt="" label={photo} dither={dither} sizes="300px" className="h-[180px] max-sm:h-[110px]" />
              <h3 className="m-0 font-code text-xl font-bold text-primary max-sm:text-base">{title}</h3>
              <p className="m-0 text-[15px] leading-[1.55] max-sm:text-sm">{text}</p>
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
            href={data?.linkedin || LINKEDIN_URL}
            className="inline-flex min-h-[52px] items-center border border-line px-[26px] font-code font-bold text-strong hover:text-strong"
          >
            LinkedIn ↗
          </a>
          <a
            href={data?.instagram || INSTAGRAM_URL}
            className="inline-flex min-h-[52px] items-center border border-line px-[26px] font-code font-bold text-strong hover:text-strong"
          >
            Instagram ↗
          </a>
        </div>
      </section>
    </>
  )
}
