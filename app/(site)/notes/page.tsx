import type { Metadata } from 'next'
import { ui, cx, type Dither } from '../_shared/ui'
import Photo from '../_shared/Photo'
import { fetchSite, notesQuery, type NoteEntry, type SanityImage } from '@/sanity/lib/siteQueries'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Notes — Liz Purrucker',
  description: "I'm a professional, yes. But I'm also human, and this is where you can meet me: unpolished little notes on what I'm reading, making and feeling.",
}

const SUBSTACK_URL = 'https://puderzuckr.substack.com'

type Note = {
  id: string
  date: string
  tag?: string
  text: string
  sub?: string
  href?: string
  hrefLabel?: string
  photo?: Dither
  image?: SanityImage
}

// Design placeholders, shown until there are On My Mind entries in Sanity.
const PLACEHOLDERS: Note[] = [
  { id: '1', date: '[DATE]', tag: 'LIFE', photo: 'dither-1', text: 'I loved writing this one about truth and return to it over and over again.' },
  { id: '2', date: '[DATE]', tag: 'ART', photo: 'dither-2', text: 'This week\'s art piece "Quiet The Mind" truly felt like mine.' },
  { id: '3', date: '[DATE]', tag: 'LIFE', text: 'The blur of life!' },
  { id: '4', date: '[DATE]', tag: 'WORDS', photo: 'dither-3', text: 'Read and like my first Substack article for The Forward Current.' },
  { id: '5', date: '[DATE]', tag: 'WORK', text: '[What moved you in your work this week]' },
  { id: '6', date: '[DATE]', tag: 'LIFE', photo: 'dither-1', text: '[A small thing you noticed this week]' },
]
const PLACEHOLDER_WEEK = { label: 'THIS WEEK // [WEEK NO.]', text: '[This week’s note — one honest paragraph.]' }

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'Europe/Berlin' }).toUpperCase()

/** ISO week number, for the "this week" label */
function isoWeek(iso: string) {
  const d = new Date(iso)
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  return Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

/** One Sanity entry as a note card, whatever its type. */
function toNote(e: NoteEntry): Note {
  const base = { id: e._id, date: fmtDate(e.publishedAt), tag: e.tag?.toUpperCase(), image: e.image }
  switch (e.entryType) {
    case 'quote':
      return { ...base, text: `“${e.quoteText ?? ''}”`, sub: e.attribution ? `— ${e.attribution}` : undefined }
    case 'link':
      return { ...base, text: e.linkTitle || e.url || '', sub: e.linkDescription, href: e.url, hrefLabel: 'read ►' }
    case 'video':
      return { ...base, text: e.caption || 'A video', href: e.videoUrl, hrefLabel: 'watch ►' }
    default:
      return { ...base, text: e.caption || '' }
  }
}

export default async function Notes() {
  const entries = await fetchSite<NoteEntry[]>(notesQuery)
  const live = Boolean(entries?.length)
  const [latest, ...rest] = live ? entries! : []
  const week: { label: string; text: string; sub?: string; href?: string; hrefLabel?: string } = latest
    ? { label: `THIS WEEK // WEEK ${isoWeek(latest.publishedAt)}`, ...toNote(latest) }
    : PLACEHOLDER_WEEK
  const notes = live ? rest.map(toNote) : PLACEHOLDERS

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
        <div className="flex flex-wrap items-center justify-between gap-6 border border-accent p-7 max-sm:p-5">
          <div className="flex max-w-[640px] flex-col gap-2">
            <div className="font-term text-xl text-accent">{week.label}</div>
            <p className="m-0 font-code text-[22px] leading-[1.45] text-strong max-sm:text-lg">{week.text}</p>
            {week.sub && <p className="m-0 text-base leading-[1.55]">{week.sub}</p>}
            {week.href && (
              <a href={week.href} target="_blank" rel="noopener noreferrer" className="w-fit font-term text-xl">
                {week.hrefLabel}
              </a>
            )}
          </div>
          <a href={SUBSTACK_URL} className={ui.btnGhost}>subscribe on substack ►</a>
        </div>
      </section>

      {notes.length > 0 && (
        <section className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] items-start gap-4 pb-24">
          {notes.map((n) => (
            <article key={n.id} className="flex flex-col border border-line bg-panel">
              <div className="flex justify-between border-b border-dashed border-line px-3 py-2 font-term text-lg text-muted">
                <span>{n.date}</span>
                {n.tag && <span className="text-accent">#{n.tag}</span>}
              </div>
              {(n.image || n.photo) && (
                <div className="px-3 pt-3">
                  <Photo
                    image={n.image}
                    alt=""
                    label="PHOTO"
                    dither={n.photo}
                    sizes="(max-width: 700px) 100vw, 320px"
                    className="h-[180px]"
                  />
                </div>
              )}
              <div className="flex flex-col gap-2 px-3 pt-3.5 pb-[18px]">
                {n.text && <p className="m-0 text-base leading-[1.55]">{n.text}</p>}
                {n.sub && <p className="m-0 text-[15px] leading-[1.5] text-muted">{n.sub}</p>}
                {n.href && (
                  <a href={n.href} target="_blank" rel="noopener noreferrer" className="w-fit font-term text-lg">
                    {n.hrefLabel}
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  )
}
