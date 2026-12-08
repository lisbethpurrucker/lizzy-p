import type { Metadata } from 'next'
import { ui, cx, type Dither } from '../_shared/ui'

export const metadata: Metadata = {
  title: 'Notes — Liz Purrucker',
  description: "Little notes, every week. What I'm reading, making, feeling.",
}

const SUBSTACK_URL = 'https://puderzuckr.substack.com'

type Note = { date: string; tag: string; text: string; photo?: Dither }

// Placeholders from the design until notes come from content files or Sanity.
const NOTES: Note[] = [
  { date: '[DATE]', tag: 'LIFE', photo: 'dither-1', text: 'I loved writing this one about truth and return to it over and over again.' },
  { date: '[DATE]', tag: 'ART', photo: 'dither-2', text: 'This week\'s art piece "Quiet The Mind" truly felt like mine.' },
  { date: '[DATE]', tag: 'LIFE', text: 'The blur of life!' },
  { date: '[DATE]', tag: 'WORDS', photo: 'dither-3', text: 'Read and like my first Substack article for The Forward Current.' },
  { date: '[DATE]', tag: 'WORK', text: '[What moved you in your work this week]' },
  { date: '[DATE]', tag: 'LIFE', photo: 'dither-1', text: '[A small thing you noticed this week]' },
]

export default function Notes() {
  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.eyebrow}>/NOTES // UPDATED WEEKLY</div>
        <h1 className={ui.pageTitle}>WHAT MOVES ME.</h1>
        <p className={cx(ui.pageIntro, 'max-w-[600px]')}>
          Little notes, every week. What I&apos;m reading, making, feeling. Unpolished on purpose.
        </p>
      </section>

      <section className="pb-10">
        <div className="flex flex-wrap items-center justify-between gap-6 border border-accent p-7 max-sm:p-5">
          <div className="flex max-w-[640px] flex-col gap-2">
            <div className="font-term text-xl text-accent">THIS WEEK // [WEEK NO.]</div>
            <p className="m-0 font-code text-[22px] leading-[1.45] text-strong max-sm:text-lg">[This week&apos;s note — one honest paragraph.]</p>
          </div>
          <a href={SUBSTACK_URL} className={ui.btnGhost}>subscribe on substack ►</a>
        </div>
      </section>

      <section className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] items-start gap-4 pb-24">
        {NOTES.map((n, i) => (
          <article key={i} className="flex flex-col border border-line bg-panel">
            <div className="flex justify-between border-b border-dashed border-line px-3 py-2 font-term text-lg text-muted">
              <span>{n.date}</span>
              <span className="text-accent">#{n.tag}</span>
            </div>
            {n.photo && (
              <div className="px-3 pt-3">
                <div className={cx(ui.shot, n.photo, 'h-[180px]')}>
                  <span className={ui.placeholder}>[ PHOTO ]</span>
                </div>
              </div>
            )}
            <p className="m-0 px-3 pt-3.5 pb-[18px] text-base leading-[1.55]">{n.text}</p>
          </article>
        ))}
      </section>
    </>
  )
}
