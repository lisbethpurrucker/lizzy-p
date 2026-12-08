import type { Metadata } from 'next'
import s from '../site.module.css'
import styles from './film.module.css'
import FilmWall, { type FilmPhoto } from './FilmWall'

export const metadata: Metadata = {
  title: 'Film — Liz Purrucker',
  description: 'My life and the people in it, on analog film.',
}

const CAPTION = '[PLACE] · [YEAR] · [FILM STOCK]'

// Placeholders until the real scans are in. Tags are examples so the filters work.
const PHOTOS: FilmPhoto[] = [
  { id: '01', tag: 'people', height: 380, tex: 'd1', caption: CAPTION },
  { id: '02', tag: 'places', height: 260, tex: 'd2', caption: CAPTION },
  { id: '03', tag: 'life', height: 320, tex: 'd3', caption: CAPTION },
  { id: '04', tag: 'people', height: 260, tex: 'd1', caption: CAPTION },
  { id: '05', tag: 'places', height: 380, tex: 'd2', caption: CAPTION },
  { id: '06', tag: 'life', height: 300, tex: 'd3', caption: CAPTION },
  { id: '07', tag: 'people', height: 340, tex: 'd1', caption: CAPTION },
  { id: '08', tag: 'places', height: 260, tex: 'd2', caption: CAPTION },
  { id: '09', tag: 'life', height: 380, tex: 'd3', caption: CAPTION },
]

export default function Film() {
  return (
    <FilmWall
      photos={PHOTOS}
      intro={
        <div className={styles.headCopy}>
          <div className={s.eyebrow}>/FILM // DOCUMENTING</div>
          <h1 className={s.pageTitle}>FILM.</h1>
          <p className={`${s.pageIntro} ${styles.intro}`}>
            I document my life and the people in it through different lenses. Analog, unedited, mostly.
          </p>
        </div>
      }
    />
  )
}
