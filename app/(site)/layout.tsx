import Link from 'next/link'
import './site.css'
import { siteFonts } from './_shared/fonts'
import SiteNav from './_shared/SiteNav'
import PageTransition from './_shared/PageTransition'
import { ui, cx } from './_shared/ui'
import { INSTAGRAM_URL, LINKEDIN_URL } from './_shared/links'
import { fetchSite, socialsQuery, type Socials } from '@/sanity/lib/siteQueries'

/*
 * Shell for the redesigned pages (/, /play, /notes, /words, /about, legal pages): fonts, theme
 * tokens, nav and footer. The old site-wide Nav and Footer hide themselves
 * on these routes (see SITE_ROUTES in components/Nav/Nav.tsx).
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const socials = await fetchSite<Socials>(socialsQuery)
  const tap = 'pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center'
  return (
    <div
      data-site-shell
      className={cx(siteFonts, 'min-h-screen bg-ground font-body text-base leading-[normal] text-fg scanlines')}
    >
      <div className={ui.wrap}>
        <SiteNav />
        <main>{children}</main>
        <footer className="flex flex-wrap justify-between gap-4 border-t border-dashed border-line pt-6 pb-9 font-term text-xl text-muted pointer-coarse:pt-3">
          <span>© LISBETH PURRUCKER · EN · DE · ES</span>
          <span className="flex flex-wrap gap-x-6 gap-y-1">
            <a href={socials?.instagram || INSTAGRAM_URL} className={tap}>
              Instagram ↗
            </a>
            <a href={socials?.linkedin || LINKEDIN_URL} className={tap}>
              LinkedIn ↗
            </a>
            <Link href="/impressum" className={tap}>
              Impressum
            </Link>
            <Link href="/privacy" className={tap}>
              Datenschutz
            </Link>
          </span>
        </footer>
      </div>
      <PageTransition />
    </div>
  )
}
