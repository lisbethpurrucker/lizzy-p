import type { Metadata } from 'next'
import s from '../site.module.css'
import styles from './play.module.css'

export const metadata: Metadata = {
  title: 'Play — Liz Purrucker',
  description: 'Experiments with no brief and no client, and the Studio Pilz installations.',
}

const EXPERIMENTS = [
  { title: 'Animating', text: 'Teaching myself to animate. Unfinished work, on purpose.', tex: 'd1' },
  { title: 'Creating', text: 'Things at the intersection of tech and art.', tex: 'd2' },
  { title: 'Generative sketches', text: 'p5.js and three.js experiments. [ADD]', tex: 'd3' },
  { title: 'TouchDesigner', text: 'Visual systems for screens and rooms. [ADD]', tex: 'd1' },
] as const

export default function Play() {
  return (
    <>
      <section className={s.pageHead}>
        <div className={s.eyebrow}>/PLAY // NO BRIEF, NO CLIENT</div>
        <h1 className={s.pageTitle}>PLAY.</h1>
        <p className={s.pageIntro}>
          Where I make things that don&apos;t need a reason. The experiments here are how my client work stays strange.
        </p>
      </section>

      <section className={styles.featuredWrap}>
        <a href="https://studiopilz.art" className={styles.featured}>
          <div className={`${styles.featuredShot} ${s.d2}`}>
            <span className={styles.featuredLabel}>[ CRT INSTALLATION PHOTO ]</span>
          </div>
          <div className={styles.featuredBody}>
            <div className={styles.featuredEyebrow}>FEATURED // STUDIO PILZ</div>
            <div className={styles.featuredTitle}>STUDIO PILZ</div>
            <p className={styles.featuredText}>
              The installation studio I run with Liam: CRT TVs, TouchDesigner and analog hardware, brought back into rooms and festivals.
            </p>
            <span className={styles.featuredCta}>visit studiopilz.art ►</span>
          </div>
        </a>
      </section>

      <section className={styles.experiments}>
        <h2 className={`${s.h2} ${styles.h2}`}>Experiments</h2>
        <div className={styles.grid}>
          {EXPERIMENTS.map(({ title, text, tex }) => (
            <a key={title} href="#" className={styles.item}>
              <div className={`${s.shot} ${s[tex]} ${styles.preview}`}>
                <span className={s.placeholder}>[ PREVIEW ]</span>
              </div>
              <div className={styles.itemTitle}>{title}</div>
              <div className={styles.itemText}>{text}</div>
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
