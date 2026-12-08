'use client'

import { useState } from 'react'
import s from '../site.module.css'
import styles from './film.module.css'

export type FilmTag = 'people' | 'places' | 'life'

export type FilmPhoto = {
  id: string
  tag: FilmTag
  caption: string
  height: number
  tex: 'd1' | 'd2' | 'd3'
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
      <section className={styles.head}>
        {intro}
        <div className={styles.filters} role="group" aria-label="Filter photos">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={styles.filter}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.wall} aria-live="polite">
        {shown.map((p) => (
          <figure key={p.id} className={styles.photo}>
            <div className={`${s.shot} ${s[p.tex]}`} style={{ height: p.height }}>
              <span className={s.placeholder}>[ FILM {p.id} ]</span>
            </div>
            <figcaption className={styles.caption}>{p.caption}</figcaption>
          </figure>
        ))}
      </section>
    </>
  )
}
