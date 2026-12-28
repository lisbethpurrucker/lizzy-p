import type { FilmPhoto } from './FilmWall'
import type { FilmProject } from '@/sanity/lib/siteQueries'

const CAPTION = '[PLACE] · [YEAR] · [FILM STOCK]'

// Design placeholders, shown until there are photos in Sanity (Documenting projects).
export const FILM_PLACEHOLDERS: FilmPhoto[] = [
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

const DITHER = ['dither-1', 'dither-2', 'dither-3'] as const

export function toPhotos(projects: FilmProject[]): FilmPhoto[] {
  return projects.flatMap((p) =>
    p.photos.map((image, i) => ({
      id: `${p._id}-${i}`,
      tag: p.filmTag,
      alt: p.title,
      image,
      height: 0,
      tex: DITHER[i % 3],
      // Caption: place · year · film stock, falling back to the project title
      caption: [p.place, p.year, p.filmStock].filter(Boolean).join(' · ') || p.title,
    })),
  )
}
