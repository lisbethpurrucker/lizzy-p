import type { Metadata } from 'next'
import { ui, cx } from '../_shared/ui'
import FilmWall, { type FilmPhoto } from './FilmWall'

export const metadata: Metadata = {
  title: 'Film — Liz Purrucker',
  description: 'My life and the people in it, on analog film.',
}

const CAPTION = '[PLACE] · [YEAR] · [FILM STOCK]'

// Placeholders until the real scans are in. Tags are examples so the filters work.
const PHOTOS: FilmPhoto[] = [
  { id: '01', tag: 'people', height: 380, tex: 'dither-1', caption: CAPTION },
  { id: '02', tag: 'places', height: 260, tex: 'dither-2', caption: CAPTION },
  { id: '03', tag: 'life', height: 320, tex: 'dither-3', caption: CAPTION },
  { id: '04', tag: 'people', height: 260, tex: 'dither-1', caption: CAPTION },
  { id: '05', tag: 'places', height: 380, tex: 'dither-2', caption: CAPTION },
  { id: '06', tag: 'life', height: 300, tex: 'dither-3', caption: CAPTION },
  { id: '07', tag: 'people', height: 340, tex: 'dither-1', caption: CAPTION },
  { id: '08', tag: 'places', height: 260, tex: 'dither-2', caption: CAPTION },
  { id: '09', tag: 'life', height: 380, tex: 'dither-3', caption: CAPTION },
]

export default function Film() {
  return (
    <FilmWall
      photos={PHOTOS}
      intro={
        <div className="flex flex-col gap-5">
          <div className={ui.eyebrow}>/FILM // DOCUMENTING</div>
          <h1 className={ui.pageTitle}>FILM.</h1>
          <p className={cx(ui.pageIntro, 'max-w-[620px]')}>
            I document my life and the people in it through different lenses. Analog, unedited, mostly.
          </p>
        </div>
      }
    />
  )
}
