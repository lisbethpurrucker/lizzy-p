import type { Metadata } from 'next'
import s from '../site.module.css'
import styles from './notes.module.css'

export const metadata: Metadata = {
  title: 'Notes — Liz Purrucker',
  description: "Little notes, every week. What I'm reading, making, feeling.",
}

const SUBSTACK_URL = 'https://puderzuckr.substack.com'

type Note = { date: string; tag: string; text: string; photo?: 'd1' | 'd2' | 'd3' }

// Placeholders from the design until notes come from content files or Sanity.
const NOTES: Note[] = [
  { date: '[DATE]', tag: 'LIFE', photo: 'd1', text: 'I loved writing this one about truth and return to it over and over again.' },
  { date: '[DATE]', tag: 'ART', photo: 'd2', text: 'This week\'s art piece "Quiet The Mind" truly felt like mine.' },
  { date: '[DATE]', tag: 'LIFE', text: 'The blur of life!' },
  { date: '[DATE]', tag: 'WORDS', photo: 'd3', text: 'Read and like my first Substack article for The Forward Current.' },
  { date: '[DATE]', tag: 'WORK', text: '[What moved you in your work this week]' },
  { date: '[DATE]', tag: 'LIFE', photo: 'd1', text: '[A small thing you noticed this week]' },
]

export default function Notes() {
  return (
    <>
      <section className={s.pageHead}>
        <div className={s.eyebrow}>/NOTES // UPDATED WEEKLY</div>
        <h1 className={s.pageTitle}>WHAT MOVES ME.</h1>
        <p className={`${s.pageIntro} ${styles.intro}`}>
          Little notes, every week. What I&apos;m reading, making, feeling. Unpolished on purpose.
        </p>
      </section>

      <section className={styles.thisWeekWrap}>
        <div className={styles.thisWeek}>
          <div className={styles.thisWeekCopy}>
            <div className={styles.thisWeekLabel}>THIS WEEK // [WEEK NO.]</div>
            <p className={styles.thisWeekText}>[This week&apos;s note — one honest paragraph.]</p>
          </div>
          <a href={SUBSTACK_URL} className={s.btnGhost}>subscribe on substack ►</a>
        </div>
      </section>

      <section className={styles.wall}>
        {NOTES.map((n, i) => (
          <article key={i} className={styles.note}>
            <div className={styles.noteHead}>
              <span>{n.date}</span>
              <span className={styles.tag}>#{n.tag}</span>
            </div>
            {n.photo && (
              <div className={styles.photoWrap}>
                <div className={`${s.shot} ${s[n.photo]} ${styles.photo}`}>
                  <span className={s.placeholder}>[ PHOTO ]</span>
                </div>
              </div>
            )}
            <p className={styles.text}>{n.text}</p>
          </article>
        ))}
      </section>
    </>
  )
}
