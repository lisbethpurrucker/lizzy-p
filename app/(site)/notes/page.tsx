import type { Metadata } from 'next'
import Image from 'next/image'
import { ui, cx, type Dither } from '../_shared/ui'
import Photo from '../_shared/Photo'
import Clamp from './Clamp'
import { fetchSite, notesQuery, type NoteEntry, type SanityImage } from '@/sanity/lib/siteQueries'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Notes — Lisbeth Purrucker',
  description: "I'm a professional, yes. But I'm also human, and this is where you can meet me: unpolished little notes on what I'm reading, making and feeling.",
}

const SUBSTACK_URL = 'https://puderzuckr.substack.com'
const TZ = 'Europe/Berlin'

type Note = {
  id: string
  /** ISO date, for grouping by month */
  at: string
  tag?: string
  kind: 'text' | 'quote'
  text: string
  sub?: string
  by?: string
  href?: string
  hrefLabel?: string
  photo?: Dither
  image?: SanityImage
}

const SPRING =
  'Spring in my hometown hits differently, and even though not everything needs an explanation, I’m fascinated by the sensational memory of a smell in the air causing emotions, and the fact that this smell is caused by the environment of this specific place that my body then remembers and relates to. Human experience is so layered.'

// Design placeholders, shown until there are On My Mind entries in Sanity.
const PLACEHOLDERS: Note[] = [
  { id: '1', at: '2026-08-03', tag: 'LIFE', kind: 'text', photo: 'dither-1', text: 'The blur of life?' },
  { id: '2', at: '2026-06-18', tag: 'ART', kind: 'text', photo: 'dither-2', text: 'This week’s art piece "Quiet The Mind" truly felt like mine.' },
  { id: '3', at: '2026-05-26', tag: 'WORDS', kind: 'text', photo: 'dither-3', text: 'Read and like my first Substack article for The Forward Current.', sub: '[A line or two about it.]', href: SUBSTACK_URL, hrefLabel: 'read ►' },
  { id: '4', at: '2026-05-13', tag: 'LIFE', kind: 'text', photo: 'dither-1', text: 'Colours and patterns.' },
  { id: '5', at: '2026-05-11', tag: 'THOUGHT', kind: 'quote', text: SPRING, by: 'me' },
]
const PLACEHOLDER_WEEK = { label: 'THIS WEEK // [WEEK NO.]', text: '[This week’s note — one honest paragraph.]' }

const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString('en-GB', { ...o, timeZone: TZ }).toUpperCase()
const monthOf = (iso: string) => fmt(iso, { month: 'short', year: '2-digit' })
const dayOf = (iso: string) => fmt(iso, { day: '2-digit', month: 'short' })

/** ISO week number, for the "this week" label */
function isoWeek(iso: string) {
  const d = new Date(iso)
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  return Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

/** One Sanity entry as a note, whatever its type. */
function toNote(e: NoteEntry): Note {
  const base = { id: e._id, at: e.publishedAt, tag: e.tag?.toUpperCase(), image: e.image, kind: 'text' as const }
  switch (e.entryType) {
    case 'quote':
      return {
        ...base,
        kind: 'quote',
        tag: base.tag ?? 'THOUGHT',
        text: (e.quoteText ?? '').replace(/^[“"]|[”"]$/g, ''),
        by: e.attribution?.replace(/^by\s+/i, ''),
      }
    case 'link':
      return { ...base, text: e.linkTitle || e.url || '', sub: e.linkDescription, href: e.url, hrefLabel: 'read ►' }
    case 'video':
      return { ...base, text: e.caption || 'A video', href: e.videoUrl, hrefLabel: 'watch ►' }
    default:
      return { ...base, text: e.caption || '' }
  }
}

/** Notes grouped by month, newest first (entries already arrive newest first). */
function byMonth(notes: Note[]) {
  const groups: { month: string; notes: Note[] }[] = []
  for (const n of notes) {
    const month = monthOf(n.at)
    const last = groups[groups.length - 1]
    if (last?.month === month) last.notes.push(n)
    else groups.push({ month, notes: [n] })
  }
  return groups
}

export default async function Notes() {
  const entries = await fetchSite<NoteEntry[]>(notesQuery)
  const live = Boolean(entries?.length)
  const [latest, ...rest] = live ? entries! : []
  const week: { label: string; text: string; sub?: string; href?: string; hrefLabel?: string; image?: SanityImage } = latest
    ? { label: `THIS WEEK // WEEK ${isoWeek(latest.publishedAt)}`, ...toNote(latest) }
    : PLACEHOLDER_WEEK
  const months = byMonth(live ? rest.map(toNote) : PLACEHOLDERS)

  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.eyebrow}>/NOTES // HUMAN MODE</div>
        <h1 className={ui.pageTitle}>WHAT MOVES ME.</h1>
        <p className={cx(ui.pageIntro, 'max-w-[600px]')}>
          I&apos;m a professional, yes. But I&apos;m also human, and this is where you can meet me: unpolished little notes on what I&apos;m reading, making and feeling.
        </p>
      </section>

      <section className="pb-10">
        <div className="flex flex-wrap items-center justify-between gap-6 border border-accent bg-panel-hot px-6 py-5 max-sm:p-5">
          {week.image?.url && (
            <Image
              src={week.image.url}
              alt=""
              width={week.image.w}
              height={week.image.h}
              sizes="(max-width: 640px) 100vw, 240px"
              className="block h-auto max-h-[320px] w-auto max-w-[240px] border border-line object-contain max-sm:max-w-full"
            />
          )}
          <div className="flex max-w-[820px] flex-1 flex-col gap-2">
            <div className="font-term text-lg text-accent">{week.label}</div>
            <p className="m-0 font-code text-xl leading-[1.45] text-strong max-sm:text-lg">{week.text}</p>
            {week.sub && <p className="m-0 text-[15px] leading-[1.55] text-accent-fg">{week.sub}</p>}
            {week.href && (
              <a href={week.href} target="_blank" rel="noopener noreferrer" className="w-fit font-code text-sm font-bold">
                {week.hrefLabel}
              </a>
            )}
          </div>
          <a
            href={SUBSTACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center self-end border border-line px-4 font-code text-sm font-bold text-primary hover:border-primary hover:text-primary"
          >
            subscribe on Substack ↗
          </a>
        </div>
      </section>

      <section aria-label="Notes" className="border-t border-line pb-24">
        {months.map(({ month, notes }) => (
          <div key={month} className="grid grid-cols-[136px_1fr] border-b border-dashed border-line max-md:grid-cols-1">
            <h2 className="m-0 pt-4 font-poster text-[38px] leading-none font-normal text-accent md:sticky md:top-4 md:self-start max-md:pt-6">
              {month}
            </h2>
            <ol className="m-0 list-none p-0">
              {notes.map((n, i) => (
                <li
                  key={n.id}
                  className={cx(
                    'grid grid-cols-[96px_1fr_auto] gap-x-6 gap-y-3 py-4 max-sm:grid-cols-[1fr_auto]',
                    i > 0 && 'border-t border-dashed border-line',
                  )}
                >
                  <time dateTime={n.at} className="pt-0.5 font-term text-lg text-muted max-sm:col-span-2">{dayOf(n.at)}</time>
                  <div className="flex min-w-0 flex-col gap-2">
                    {n.tag && <div className="font-term text-base text-accent">#{n.tag}</div>}
                    {n.kind === 'quote' ? (
                      <>
                        <div className="border-l-2 border-accent pl-3">
                          <Clamp lines={3} className="font-code text-[15px] leading-[1.6] text-strong">{n.text}</Clamp>
                        </div>
                        {n.by && <div className="font-code text-xs font-bold text-primary">— {n.by}</div>}
                      </>
                    ) : (
                      <p className="m-0 text-base leading-[1.55]">{n.text}</p>
                    )}
                    {n.sub && (
                      <Clamp lines={2} className="text-sm leading-[1.6] text-primary">{n.sub}</Clamp>
                    )}
                    {n.href && (
                      <a href={n.href} target="_blank" rel="noopener noreferrer" className="w-fit font-code text-sm font-bold">
                        {n.hrefLabel}
                      </a>
                    )}
                  </div>
                  {n.image || n.photo ? (
                    <Photo
                      image={n.image}
                      alt=""
                      label="PHOTO"
                      dither={n.photo}
                      sizes="180px"
                      className="h-[120px] w-[170px] max-sm:h-[90px] max-sm:w-[120px]"
                    />
                  ) : (
                    <span />
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>
    </>
  )
}
