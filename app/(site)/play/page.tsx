import type { Metadata } from 'next'
import { ui, cx, type Dither } from '../_shared/ui'
import Photo from '../_shared/Photo'
import { fetchSite, playQuery, filmQuery, type PlayData, type FilmProject } from '@/sanity/lib/siteQueries'
import FilmWall from './FilmWall'
import TerminalPoem from './TerminalPoem'
import { toPhotos, FILM_PLACEHOLDERS } from './film'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Play — Lisbeth Purrucker',
  description: 'Experiments with no brief and no client, and the Studio Pilz installations.',
}

const DITHERS: Dither[] = ['dither-1', 'dither-2', 'dither-3']

const STUDIO_FALLBACK = {
  title: 'Studio Pilz',
  text: "The creative studio I founded with my brilliant partner Liam. We process the human experience through technology. It's the tension between the deeply human and the computational that makes the work so fulfilling.",
  href: 'https://studiopilz.art',
}

// Design placeholders, shown until there are experiments in Sanity.
const EXPERIMENTS_FALLBACK = [
  { title: 'Animating', text: 'Teaching myself to animate. Unfinished work, on purpose.' },
  { title: 'Creating', text: 'Things at the intersection of tech and art.' },
  { title: 'Generative sketches', text: 'p5.js and three.js experiments. [ADD]' },
  { title: 'TouchDesigner', text: 'Visual systems for screens and rooms. [ADD]' },
].map((e) => ({ ...e, kind: undefined as string | undefined, href: '#', cover: null }))

const KIND_LABEL: Record<string, string> = {
  animating: 'ANIMATING',
  creating: 'CREATING',
  generative: 'GENERATIVE',
  touchdesigner: 'TOUCHDESIGNER',
}

const POEM = [
  'In this world of isolation',
  'A computer could rule the nation',
  'Become your planet preservation',
  'Your hands touch imagination',
]

export default async function Play() {
  const [data, film] = await Promise.all([fetchSite<PlayData>(playQuery), fetchSite<FilmProject[]>(filmQuery)])
  const photos = film?.length ? toPhotos(film) : FILM_PLACEHOLDERS
  const studio = data?.studio
  const studioHref = studio?.externalLink || STUDIO_FALLBACK.href
  const studioHost = studioHref.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  const experiments = data?.experiments?.length
    ? data.experiments.map((e) => ({
        title: e.title,
        text: e.shortDescription,
        kind: e.experimentKind,
        href: e.slug && e.categorySlug ? `/universe/${e.categorySlug}/${e.slug}` : '#',
        cover: e.cover,
      }))
    : EXPERIMENTS_FALLBACK

  return (
    <>
      <section className={cx(ui.pageHead, 'grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-end gap-x-12 max-lg:grid-cols-1')}>
        <div className="flex flex-col gap-5">
          <div className={ui.eyebrow}>/PLAY // NO BRIEF, NO CLIENT</div>
          <h1 className={ui.pageTitle}>PLAY.</h1>
          <p className="m-0 max-w-[620px] font-code text-[length:clamp(22px,2.6vw,30px)] leading-[1.3] font-bold text-strong">
            How can technology be a human experience?
          </p>
        </div>
        <TerminalPoem lines={POEM} className="w-full max-w-[520px] justify-self-end max-lg:mt-4 max-lg:justify-self-start" />
      </section>

      <section className="pb-[72px]">
        <a href={studioHref} className="flex flex-wrap border border-accent bg-panel-hot text-accent-fg hover:text-accent-fg">
          {studio?.cover?.url ? (
            <Photo
              image={studio.cover}
              alt={studio.title}
              label=""
              sizes="(max-width: 900px) 100vw, 600px"
              className="min-h-[320px] flex-[1_1_420px] border-0"
            />
          ) : (
            <div className="flex min-h-[320px] flex-[1_1_420px] items-end p-3 dither-2">
              <span className="bg-accent px-1.5 font-term text-lg text-on-fill">[ CRT INSTALLATION PHOTO ]</span>
            </div>
          )}
          <div className="flex flex-[1_1_420px] flex-col justify-center gap-4 p-9">
            <div className="font-term text-xl text-accent">FEATURED // STUDIO PILZ</div>
            <div className="font-poster text-[length:clamp(44px,5vw,56px)] leading-none text-strong uppercase">
              {studio?.title || STUDIO_FALLBACK.title}
            </div>
            <p className="m-0 text-[17px] leading-[1.6] whitespace-pre-line">{studio?.studioMission || STUDIO_FALLBACK.text}</p>
            <span className="font-code font-bold text-accent">visit {studioHost} ►</span>
          </div>
        </a>
      </section>

      <section className="flex flex-col gap-7 pb-24">
        <h2 className={cx(ui.h2Base, 'text-5xl')}>Experiments</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5">
          {experiments.map(({ title, text, kind, href, cover }, i) => (
            <a key={title} href={href} className="group flex flex-col gap-3 text-fg hover:text-fg">
              <Photo image={cover} alt="" label="PREVIEW" dither={DITHERS[i % 3]} sizes="(max-width: 700px) 100vw, 300px" className="h-[220px]" />
              {kind && <div className="font-term text-lg text-accent">{KIND_LABEL[kind] ?? kind.toUpperCase()}</div>}
              <div className="font-code text-[22px] font-bold text-primary group-hover:text-strong">{title}</div>
              {text && <div className="line-clamp-3 text-[15px] leading-[1.5]">{text}</div>}
            </a>
          ))}
        </div>
      </section>

      <FilmWall
        photos={photos}
        intro={
          <div className="flex flex-col gap-4">
            <div className={ui.eyebrow}>FILM // DOCUMENTING</div>
            <h2 className={cx(ui.h2Base, 'text-5xl')}>Film</h2>
            <p className={cx(ui.pageIntro, 'max-w-[620px]')}>
              A peek into my life, as I document it on my Olympus.
            </p>
          </div>
        }
      />
    </>
  )
}
