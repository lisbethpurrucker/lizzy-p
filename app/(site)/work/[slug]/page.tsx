import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { ui, cx } from '../../_shared/ui'
import Photo from '../../_shared/Photo'
import RichText, { hasText } from '../../_shared/RichText'
import { CALENDLY_URL } from '../../_shared/links'
import { caseStudyQuery, caseStudySlugsQuery, fetchSite, type CaseStudy } from '@/sanity/lib/siteQueries'

export const revalidate = 60

export async function generateStaticParams() {
  const slugs = await fetchSite<string[]>(caseStudySlugsQuery)
  return (slugs ?? []).map((slug) => ({ slug }))
}

const getCase = (slug: string) => fetchSite<CaseStudy>(caseStudyQuery, { slug })

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = await getCase(params.slug)
  if (!c) return {}
  return { title: `${c.title} — Lisbeth Purrucker`, description: c.outcomeLine || c.tagline }
}

export default async function CaseStudyPage({ params }: { params: { slug: string } }) {
  const c = await getCase(params.slug)
  if (!c) notFound()

  // The five case-study sections; projects not yet rewritten fall back to the older write-up.
  const sections = [
    { title: 'STARTING POINT', body: c.startingPoint },
    { title: 'DECISIONS', body: c.decisions },
    { title: 'WHAT I BUILT', body: c.whatIBuilt },
    { title: 'RESULT', body: c.result },
    { title: 'RELEASE', body: c.release },
  ].filter((s) => hasText(s.body))
  const shown = sections.length
    ? sections
    : [
        { title: 'WHY IT EXISTS', body: c.theWhy },
        { title: 'HOW IT WAS BUILT', body: c.theHow },
        { title: 'WHAT I LEARNED', body: c.whatILearned },
      ].filter((s) => hasText(s.body))

  const years = c.yearEnd && c.yearEnd !== c.yearStart ? [c.yearStart, c.yearEnd].filter(Boolean).join('–') : c.yearStart ?? ''
  const meta = [c.role, years].filter(Boolean).join(' · ').toUpperCase()
  const gallery = (c.gallery ?? []).filter((g) => g.url !== c.cover?.url)
  // Tall images are phone screens, the rest laptop or desktop screens.
  const phones = gallery.filter((g) => g.w / g.h < 0.8)
  const wide = gallery.filter((g) => g.w / g.h >= 0.8)

  return (
    <article>
      <section className={ui.pageHead}>
        <Link href="/#work" className="w-fit font-term text-xl">
          ◄ /work
        </Link>
        <div className={ui.eyebrow}>
          CASE STUDY{meta && ` // ${meta}`}
        </div>
        <h1 className={cx(ui.pageTitle, 'uppercase')}>{c.title}</h1>
        {(c.outcomeLine || c.tagline) && (
          <p className={cx(ui.pageIntro, 'max-w-[720px]')}>{c.outcomeLine || c.tagline}</p>
        )}
        {c.isInitiaClient && (
          <span className="w-fit bg-accent px-2.5 py-0.5 font-term text-xl text-on-fill">✦ INITIA CLIENT</span>
        )}
      </section>

      {c.metrics?.length ? (
        <section aria-label="Results" className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3 pb-12">
          {c.metrics.map((m, i) => (
            <div key={i} className="flex flex-col gap-1.5 border border-line p-5">
              <div className="font-code text-[40px] font-bold text-accent">{m.value}</div>
              {m.label && <div className="font-term text-xl text-muted">■ {m.label}</div>}
            </div>
          ))}
        </section>
      ) : null}

      <div className="pb-16">
        <Photo
          image={c.cover}
          alt={c.title}
          label={`${c.title.toUpperCase()} SCREENSHOT`}
          sizes="(max-width: 1280px) 100vw, 1216px"
          className="h-[min(60vw,560px)] max-sm:h-[260px]"
          priority
          mockups
        />
      </div>

      <div className="flex max-w-[820px] flex-col gap-14 pb-20">
        {shown.map((s, i) => (
          <section key={s.title} className="flex flex-col gap-4">
            <div className={ui.eyebrow}>
              {String(i + 1).padStart(2, '0')} // {s.title}
            </div>
            <RichText value={s.body} />
          </section>
        ))}

        {c.founderQuote?.quote && (
          <figure className="m-0 flex flex-col gap-4 border border-accent bg-panel-hot p-8 max-sm:p-5">
            <blockquote className="m-0 font-code text-[22px] leading-[1.45] text-strong max-sm:text-lg">
              &ldquo;{c.founderQuote.quote}&rdquo;
            </blockquote>
            {(c.founderQuote.name || c.founderQuote.role) && (
              <figcaption className="font-term text-xl text-accent">
                — {[c.founderQuote.name, c.founderQuote.role].filter(Boolean).join(', ')}
              </figcaption>
            )}
          </figure>
        )}
      </div>

      {gallery.length > 0 && (
        <section aria-label="Screens" className="flex flex-col gap-4 pb-20">
          <div className={ui.eyebrow}>SCREENS // {String(gallery.length).padStart(2, '0')}</div>
          {wide.length > 0 && (
            <div className="relative grid grid-cols-1 gap-x-[4%] gap-y-8 border border-line bg-panel p-[clamp(20px,4vw,56px)] md:grid-cols-2">
              <div aria-hidden="true" className="dither-1 absolute inset-0 opacity-15" />
              {wide.map((g, i) => (
                <Screen key={g.url} g={g} n={i + 1} sizes="(max-width: 768px) 100vw, 560px" />
              ))}
            </div>
          )}
          {phones.length > 0 && (
            <div className="relative flex snap-x snap-mandatory justify-center gap-[clamp(16px,4vw,56px)] overflow-x-auto border border-line bg-panel p-[clamp(20px,4vw,56px)] max-md:justify-start">
              <div aria-hidden="true" className="dither-3 absolute inset-0 opacity-15" />
              {phones.map((g, i) => (
                <Screen key={g.url} g={g} n={wide.length + i + 1} sizes="260px" phone />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="flex flex-col items-start gap-6 border-t border-dashed border-line py-16">
        {(c.tags?.length || c.externalLink) && (
          <div className="flex flex-wrap items-center gap-2.5 font-term text-xl">
            {c.tags?.map((t) => (
              <span key={t} className="border border-line px-2.5 py-0.5 text-muted">
                {t}
              </span>
            ))}
            {c.externalLink && (
              <a href={c.externalLink} target="_blank" rel="noopener noreferrer" className="px-1">
                visit ►
              </a>
            )}
          </div>
        )}
        <h2 className={ui.h2}>Building something like this?</h2>
        <a href={CALENDLY_URL} className={ui.btnAccent}>
          Book an intro call ►
        </a>
      </section>
    </article>
  )
}

/** One screen of the gallery: a mockup shown whole, numbered underneath. */
function Screen({ g, n, sizes, phone }: { g: { url: string; w: number; h: number; alpha?: boolean }; n: number; sizes: string; phone?: boolean }) {
  return (
    <figure className={cx('relative m-0 flex shrink-0 snap-center flex-col items-center gap-3', phone && 'w-[clamp(150px,22vw,250px)]')}>
      <Image
        src={g.url}
        alt=""
        width={g.w}
        height={g.h}
        sizes={sizes}
        className={cx('block h-auto w-full', !g.alpha && 'border border-line')}
      />
      <figcaption className="font-term text-lg text-muted">SCREEN {String(n).padStart(2, '0')}</figcaption>
    </figure>
  )
}
