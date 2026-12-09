import type { Metadata } from 'next'
import { ui, cx } from '../_shared/ui'
import Photo from '../_shared/Photo'
import { fetchSite, wordsQuery, type WordsData, type Talk } from '@/sanity/lib/siteQueries'
import { fetchEssays, type Essay } from '@/lib/substack'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Words — Liz Purrucker',
  description: 'Essays on money, bodies, creativity and building, and talks.',
}

const DEFAULT_FEEDS = ['https://puderzuckr.substack.com/feed', 'https://theforwardcurrent.substack.com/feed']
const HOME_PUBLICATION = 'https://puderzuckr.substack.com'
const FALLBACK_EMAIL = 'lisbethpurrucker@gmail.com'

/* Design placeholders, used when the feeds can't be reached or no talks are in Sanity yet. */
const ESSAY_FALLBACK: Essay[] = [
  ['The most profitable belief the system has you hold', 'Why money education equals freedom education.'],
  ['To The Mamas Who Managed Everything', 'Except their own money'],
  ['The Words That We Swallow', 'And how they always find their way back up'],
  ['Plot Twist: Money is a Woman', 'On the sin nature of money and why that changes everything'],
  ['The documentary that finally got me moving', 'Plastics, hormones, and the wardrobe question nobody is asking'],
  ['The Creative Block from a Different Angle', 'On emotion as creative fuel'],
].map(([title, subtitle]) => ({
  title,
  subtitle,
  link: HOME_PUBLICATION,
  date: new Date(NaN),
  excerpt: '[First two lines of the essay, pulled from Substack.]',
  minutes: 0,
  publication: 'Critical Sidequest',
  publicationUrl: HOME_PUBLICATION,
}))
const TALK_FALLBACK: Talk[] = [1, 2, 3].map((i) => ({ _id: `placeholder-${i}`, title: '[TALK TITLE]', event: '[Event', city: 'City]' }))

const SPEAKING_FALLBACK =
  "[One or two sentences on what you speak about: building products as a non-technical founder's partner, creative technology, money and women.]"

const dateLabel = (d: Date) =>
  Number.isNaN(d.getTime())
    ? '[DATE]'
    : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Europe/Berlin' }).toUpperCase()

export default async function Words() {
  const data = await fetchSite<WordsData>(wordsQuery)
  const sub = data?.substack
  const feeds = [...(sub?.rssUrl ? [sub.rssUrl] : DEFAULT_FEEDS), ...(sub?.additionalRssUrls ?? [])]
  const fetched = await fetchEssays(feeds, sub?.filterAuthor ?? 'Lisbeth')
  const essays = fetched.length ? fetched : ESSAY_FALLBACK
  const [latest, ...rest] = essays
  const archive = rest.slice(0, 5)

  const home = sub?.rssUrl ? sub.rssUrl.replace(/\/feed\/?$/, '') : HOME_PUBLICATION
  const homeName = (sub?.name || 'critical sidequest').toLowerCase()
  const talks = data?.talks?.length ? data.talks : TALK_FALLBACK
  const speakingIntro = data?.speaking?.intro?.split(/\n\s*\n/).filter(Boolean) ?? [SPEAKING_FALLBACK]
  const email = data?.speaking?.ctaEmail || data?.email || FALLBACK_EMAIL
  const marquee = essays.slice(0, 4).map((e) => e.title.toUpperCase())

  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.eyebrow}>/WORDS // WRITTEN AND SPOKEN</div>
        <h1 className={ui.pageTitle}>WORDS.</h1>
        <p className={cx(ui.pageIntro, 'max-w-[600px]')}>
          I use words to make sense of things: money, bodies, creativity, building. For play, for processing, for connection.
        </p>
      </section>

      {/* ── Ticker of essay titles ── */}
      <div className="mb-16 overflow-hidden border-y border-dashed border-line py-5" aria-hidden="true">
        <div className="marquee flex w-max font-poster text-[length:clamp(24px,2.6vw,34px)] leading-none whitespace-nowrap text-accent">
          {[0, 1].map((copy) =>
            marquee.map((t, i) => (
              <span key={`${copy}-${i}`} className="flex items-center gap-10 pr-10">
                {t}
                <span className="text-primary">✦</span>
              </span>
            )),
          )}
        </div>
      </div>

      {/* ── Latest essay ── */}
      <a
        href={latest.link}
        className="group mb-24 grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-6 border border-accent bg-panel-hot p-3 text-fg hover:text-fg"
      >
        <div className="flex flex-col justify-center gap-5 p-5 max-sm:p-3">
          <div className="flex flex-wrap items-center gap-3 font-term text-lg">
            <span className="bg-accent px-2 text-on-fill">LATEST ESSAY</span>
            <span className="text-accent">
              {dateLabel(latest.date)} · {latest.minutes ? `${latest.minutes} MIN READ` : '[X] MIN READ'}
            </span>
          </div>
          <h2 className="m-0 font-code text-[length:clamp(30px,3.6vw,44px)] leading-[1.15] font-bold text-strong">{latest.title}</h2>
          {latest.subtitle && <p className="m-0 text-lg leading-[1.5]">{latest.subtitle}</p>}
          {latest.excerpt && <p className="m-0 text-[15px] leading-[1.6] text-accent-fg">{latest.excerpt}</p>}
          <span className="font-code font-bold text-accent">read on {latest.publication.toLowerCase()} ►</span>
        </div>
        <Photo
          image={latest.image ? { url: latest.image, w: 0, h: 0 } : null}
          alt=""
          label="ESSAY IMAGE"
          dither="dither-1"
          sizes="(max-width: 800px) 100vw, 600px"
          className="scan-reveal min-h-[300px] border-line"
        />
      </a>

      {/* ── Archive ── */}
      <section className="flex flex-col gap-6 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className={ui.h2}>The archive</h2>
          <a href={home} className="font-code font-bold">all essays on substack ►</a>
        </div>
        <ol className="m-0 list-none border-t border-dashed border-line p-0">
          {archive.map((e, i) => (
            <li key={e.link + i} className="border-b border-dashed border-line">
              <a
                href={e.link}
                className="group grid grid-cols-[48px_1fr_auto_32px] items-baseline gap-4 py-5 text-fg hover:text-fg max-sm:grid-cols-[36px_1fr_24px]"
              >
                <span className="font-term text-xl text-accent">{String(i + 2).padStart(2, '0')}</span>
                <span className="flex flex-col gap-1.5">
                  <span className="font-code text-xl font-bold text-primary group-hover:underline">{e.title}</span>
                  {e.subtitle && <span className="text-[15px] leading-[1.5]">{e.subtitle}</span>}
                  <span className="hidden font-term text-lg text-muted max-sm:block">{dateLabel(e.date)}</span>
                </span>
                <span className="font-term text-lg text-muted max-sm:hidden">{dateLabel(e.date)}</span>
                <span className="text-right font-code text-accent" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Speaking ── */}
      <section id="speaking" className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] items-start gap-12 pb-24">
        <div className="flex flex-col gap-5">
          <h2 className={ui.h2}>Speaking</h2>
          {speakingIntro.map((p, i) => (
            <p key={i} className="m-0 max-w-[520px] text-[17px] leading-[1.6]">{p}</p>
          ))}
          <div className="pt-2">
            <a href={`mailto:${email}?subject=${encodeURIComponent('Speaking invitation')}`} className={ui.btnAccent}>
              {data?.speaking?.ctaText || 'Invite me to speak'} ►
            </a>
          </div>
        </div>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {talks.map((t) => (
            <TalkCard key={t._id} talk={t} />
          ))}
        </ul>
      </section>

      {/* ── Subscribe ── */}
      <section className="mb-24 flex flex-wrap items-center justify-between gap-6 border border-primary bg-panel p-7 max-sm:p-5">
        <div className="flex max-w-[560px] flex-col gap-3">
          <div className="font-code font-bold text-primary">
            &gt; subscribe --{homeName.replace(/\s+/g, '-')}<span className="cursor-blink">_</span>
          </div>
          <p className="m-0 font-code text-[22px] leading-[1.4] text-strong max-sm:text-lg">
            New essays straight to your inbox. No schedule, no spam, just when something needs saying.
          </p>
        </div>
        <a href={`${home}/subscribe`} className={ui.btnPrimary}>Subscribe on Substack ►</a>
      </section>
    </>
  )
}

function TalkCard({ talk }: { talk: Talk }) {
  const d = talk.date ? new Date(talk.date) : null
  const day = d ? String(d.getUTCDate()).padStart(2, '0') : '[DD]'
  const monthYear = d
    ? d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }).toUpperCase()
    : '[MON YY]'
  const where = [talk.event, talk.city].filter(Boolean).join(' · ')
  return (
    <li className="grid grid-cols-[88px_1fr] border border-line bg-panel">
      <div className="flex flex-col items-center justify-center border-r border-dashed border-line px-2 py-4 text-center">
        <span className="font-poster text-[40px] leading-none text-accent">{day}</span>
        <span className="font-term text-base text-muted">{monthYear}</span>
      </div>
      <div className="flex flex-col gap-1.5 px-4 py-4">
        <span className="font-code text-lg font-bold text-primary">{talk.title}</span>
        {where && <span className="text-[15px]">{where}</span>}
        {talk.link ? (
          <a href={talk.link} className="font-code text-sm font-bold">watch / slides ►</a>
        ) : talk._id.startsWith('placeholder') ? (
          <span className="font-code text-sm font-bold text-primary">watch / slides ►</span>
        ) : null}
      </div>
    </li>
  )
}
