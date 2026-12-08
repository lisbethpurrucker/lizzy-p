'use client'

import { useState } from 'react'
import { ui, cx, type Dither } from '../_shared/ui'

export type FilmTag = 'people' | 'places' | 'life'

export type FilmPhoto = {
  id: string
  tag: FilmTag
  caption: string
  height: number
  tex: Dither
}

const FILTERS: { value: FilmTag | 'all'; label: string }[] = [
  { value: 'all', label: 'ALL' },
  { value: 'people', label: 'PEOPLE' },
  { value: 'places', label: 'PLACES' },
  { value: 'life', label: 'LIFE' },
]

export default function FilmWall({ intro, photos }: { intro: React.ReactNode; photos: FilmPhoto[] }) {
  const [filter, setFilter] = useState<FilmTag | 'all'>('all')
  const shown = filter === 'all' ? photos : photos.filter((p) => p.tag === filter)

  return (
    <>
      <section className="flex flex-wrap items-end justify-between gap-6 pt-16 pb-12">
        {intro}
        <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter photos">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className="cursor-pointer border border-line bg-transparent px-3 py-1 font-term text-xl text-primary hover:text-strong aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-ground pointer-coarse:min-h-11 pointer-coarse:px-4"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="columns-[320px] gap-4 pb-24" aria-live="polite">
        {shown.map((p) => (
          <figure key={p.id} className="mb-4 flex break-inside-avoid flex-col gap-2">
            <div className={cx(ui.shot, p.tex)} style={{ height: p.height }}>
              <span className={ui.placeholder}>[ FILM {p.id} ]</span>
            </div>
            <figcaption className="font-term text-lg text-muted">{p.caption}</figcaption>
          </figure>
        ))}
      </section>
    </>
  )
}
