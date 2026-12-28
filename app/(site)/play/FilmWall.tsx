'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ui, cx, type Dither } from '../_shared/ui'

export type FilmTag = 'people' | 'places' | 'life'

export type FilmPhoto = {
  id: string
  /** Untagged photos only show under ALL */
  tag?: FilmTag
  alt?: string
  /** A real scan from Sanity; without one, a dithered placeholder box of `height` is shown */
  image?: { url: string; w: number; h: number; lqip?: string }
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
  // Only offer filters that have photos (none at all until photos are tagged in Sanity)
  const filters = FILTERS.filter((f) => f.value === 'all' || photos.some((p) => p.tag === f.value))

  return (
    <section id="film" aria-label="Film" className="scroll-mt-6 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
        {intro}
        {filters.length > 1 && (
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter photos">
            {filters.map(({ value, label }) => (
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
        )}
      </div>

      <div className="columns-[320px] gap-4 max-sm:columns-2 max-sm:gap-2.5" aria-live="polite">
        {shown.map((p) => (
          <figure key={p.id} className="mb-4 flex break-inside-avoid flex-col gap-2 max-sm:mb-2.5 max-sm:gap-1">
            {p.image ? (
              <div className="border border-line bg-panel">
                <Image
                  src={p.image.url}
                  alt={p.alt ?? ''}
                  width={p.image.w}
                  height={p.image.h}
                  sizes="(max-width: 700px) 100vw, 400px"
                  placeholder={p.image.lqip ? 'blur' : 'empty'}
                  blurDataURL={p.image.lqip}
                  className="block h-auto w-full"
                />
              </div>
            ) : (
              <div className={cx(ui.shot, p.tex)} style={{ height: p.height }}>
                <span className={ui.placeholder}>[ FILM {p.id} ]</span>
              </div>
            )}
            <figcaption className="font-term text-lg text-muted max-sm:text-base max-sm:leading-tight">{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
