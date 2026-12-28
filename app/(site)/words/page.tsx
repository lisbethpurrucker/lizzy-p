import type { Metadata } from 'next'
import { ui, cx } from '../_shared/ui'
import { fetchSite, wordsQuery, type WordsData, type Talk } from '@/sanity/lib/siteQueries'
import { fetchEssays } from '@/lib/substack'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Words — Lisbeth Purrucker',
  description: 'Talks, panels and workshops on women in tech, building products and creative technology.',
}

const DEFAULT_FEEDS = ['https://puderzuckr.substack.com/feed', 'https://theforwardcurrent.substack.com/feed']
const HOME_PUBLICATION = 'https://puderzuckr.substack.com'
const FALLBACK_EMAIL = 'lisbethpurrucker@gmail.com'

const FORMATS = ['PANELS', 'TALKS', 'WORKSHOPS', 'FIRESIDE CHATS', 'PODCASTS']
const KIND_LABEL: Record<string, string> = {
  panel: 'PANEL',
  talk: 'TALK',
  workshop: 'WORKSHOP',
  fireside: 'FIRESIDE',
  podcast: 'PODCAST',
}

const TOPICS = [
  { title: 'Women in tech', text: 'Being a female technical co-founder, fear and uncertainty in public, and building a founder life that stays sustainable.' },
  { title: 'From career change to CTO', text: 'Sport, finance, a coding bootcamp, then CTO. What changing careers into tech actually takes.' },
  { title: 'Building with non-technical founders', text: 'What an investable first product really needs, and what founders can safely leave out.' },
  { title: 'Building with AI', text: 'How I use AI to ship real products faster, and where it still needs a human.' },
  { title: 'Creative technology', text: 'Old CRT TVs, TouchDesigner and art installations, and what art teaches product building.' },
]

const SPEAKING_FALLBACK = [
  'For most of my life, public speaking terrified me. Then I stepped into a co-founder role, and suddenly I was being called onto stages.',
  "I'm now open to speaking engagements, panels, and conversations where that perspective is useful.",
]

/* Design placeholders, used when the feeds can't be reached or no talks are in Sanity yet. */
const ESSAY_FALLBACK = [
  ['The most profitable belief the system has you hold', 'Why money education equals freedom education'],
  ['To The Mamas Who Managed Everything', 'Except their own money'],
  ['The Words That We Swallow', 'And how they always find their way back up'],
  ['Plot Twist: Money is a Woman', 'On the sin nature of money and why that changes everything'],
  ['The documentary that finally got me moving', 'Plastics, hormones, and the wardrobe question nobody is asking'],
  ['The Creative Block from a Different Angle', 'On emotion as creative fuel'],
].map(([title, subtitle]) => ({ title, subtitle, link: HOME_PUBLICATION }))
const TALK_FALLBACK: Talk[] = [1, 2].map((i) => ({ _id: `placeholder-${i}`, kind: 'panel', title: '[PANEL TOPIC]', event: '[Event / host]', city: 'Berlin' }))

export default async function Words() {
  const data = await fetchSite<WordsData>(wordsQuery)
  const sub = data?.substack
  const feeds = [...(sub?.rssUrl ? [sub.rssUrl] : DEFAULT_FEEDS), ...(sub?.additionalRssUrls ?? [])]
  const fetched = await fetchEssays(feeds, sub?.filterAuthor ?? 'Lisbeth')
  const essays = (fetched.length ? fetched : ESSAY_FALLBACK).slice(0, 6)

  const home = sub?.rssUrl ? sub.rssUrl.replace(/\/feed\/?$/, '') : HOME_PUBLICATION
  const homeName = (sub?.name || 'critical sidequest').toLowerCase()
  const talks = data?.talks?.length ? data.talks : TALK_FALLBACK
  const intro = data?.speaking?.intro?.split(/\n\s*\n/).filter(Boolean) ?? SPEAKING_FALLBACK
  const mailto = `mailto:${data?.speaking?.ctaEmail || data?.email || FALLBACK_EMAIL}?subject=${encodeURIComponent('Speaking invitation')}`

  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.eyebrow}>/WORDS // SPOKEN AND WRITTEN</div>
        <h1 className={ui.pageTitle}>WORDS.</h1>
        <p className={cx(ui.pageIntro, 'max-w-[600px]')}>
          Panels, talks and workshops on women in tech, building products and creative technology. And occasional essays when I have something unvarnished to say.
        </p>
      </section>

      {/* ── Speaking ── */}
      <section id="speaking" className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] items-start gap-12 pb-20">
        <div className="flex flex-col gap-4">
          <div className={ui.eyebrow}>01 // SPEAKING</div>
          <h2 className={ui.h2}>Speaking</h2>
          {intro.map((p, i) => (
            <p key={i} className="m-0 max-w-[560px] text-[17px] leading-[1.6]">{p}</p>
          ))}
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Formats">
            {FORMATS.map((f) => (
              <li key={f} className="border border-primary px-2 py-0.5 font-term text-lg text-primary">{f}</li>
            ))}
          </ul>
          <div className="pt-1">
            <a href={mailto} className={ui.btnAccent}>{data?.speaking?.ctaText || 'Invite me to speak'} ►</a>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="font-code text-sm font-bold text-primary">&gt; past_stages.log</div>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {talks.map((t) => (
              <StageCard key={t._id} talk={t} />
            ))}
          </ul>
          <a
            href={mailto}
            className="border border-dashed border-line px-4 py-3.5 font-term text-xl text-primary hover:border-primary"
          >
            [ NEXT STAGE: YOURS? ]<span className="cursor-blink">_</span>
          </a>
        </div>
      </section>

      {/* ── Topics ── */}
      <section className="flex flex-col gap-6 pb-24">
        <div className="flex flex-col gap-2">
          <div className={ui.eyebrow}>02 // TOPICS</div>
          <h2 className={ui.h2}>What I talk about</h2>
        </div>
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3 p-0">
          {TOPICS.map(({ title, text }, i) => (
            <li key={title} className="flex flex-col gap-2.5 border border-line bg-panel p-5">
              <span className="font-term text-lg text-accent">{String(i + 1).padStart(2, '0')} //</span>
              <h3 className="m-0 font-code text-lg font-bold leading-[1.35] text-primary">{title}</h3>
              <p className="m-0 text-[15px] leading-[1.55]">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Essays ── */}
      <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-12 border-t border-dashed border-line pt-12 pb-24 max-md:grid-cols-1">
        <div className="flex flex-col gap-3">
          <div className={ui.eyebrow}>03 // ON THE SIDE</div>
          <h2 className="m-0 font-code text-[26px] font-bold text-strong">Personal essays</h2>
          <p className="m-0 max-w-[360px] text-[15px] leading-[1.6]">
            I also write a personal Substack, {homeName}, about money, bodies and creativity. Not about work, just where my head goes.
          </p>
          <a href={home} className="font-code text-sm font-bold">read {homeName} ↗</a>
        </div>
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-8 p-0">
          {essays.map((e, i) => (
            <li key={e.link + i} className="border-t border-dashed border-line">
              <a href={e.link} className="group grid grid-cols-[32px_1fr] gap-2 py-4 text-fg hover:text-fg">
                <span className="font-term text-lg text-muted">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex flex-col gap-1">
                  <span className="font-code text-[15px] font-bold leading-[1.4] text-strong group-hover:underline">{e.title}</span>
                  {e.subtitle && <span className="text-sm leading-[1.45] text-primary">{e.subtitle}</span>}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

function StageCard({ talk }: { talk: Talk }) {
  const when = talk.date
    ? new Date(talk.date).toLocaleDateString('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }).toUpperCase()
    : '[MON YY]'
  const where = [talk.event, talk.city].filter(Boolean).join(' · ')
  const title = <span className="font-code text-lg font-bold text-primary">{talk.title}</span>
  return (
    <li className="grid grid-cols-[96px_1fr] border border-line bg-panel">
      <div className="flex flex-col items-center justify-center gap-1 border-r border-dashed border-line px-2 py-3.5 text-center">
        <span className="bg-accent px-1.5 font-term text-base text-on-fill">{KIND_LABEL[talk.kind ?? ''] ?? 'TALK'}</span>
        <span className="font-term text-base text-muted">{when}</span>
      </div>
      <div className="flex flex-col justify-center gap-1 px-4 py-3.5">
        {talk.link ? (
          <a href={talk.link} className="group">
            {title} <span aria-hidden="true" className="font-code text-accent">↗</span>
          </a>
        ) : (
          title
        )}
        {where && <span className="font-term text-base text-muted">{where}</span>}
        {talk.description && <p className="m-0 pt-1 text-[15px] leading-[1.55]">{talk.description}</p>}
      </div>
    </li>
  )
}
