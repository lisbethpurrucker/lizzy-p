import Link from 'next/link'
import s from './site.module.css'
import { siteFonts } from './_shared/fonts'
import SiteNav from './_shared/SiteNav'

/*
 * Shell for the redesigned pages (/, /play, /film, /notes, legal pages): fonts, theme
 * tokens, nav and footer. The old site-wide Nav and Footer hide themselves
 * on these routes (see SITE_ROUTES in components/Nav/Nav.tsx).
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${siteFonts} ${s.page}`} data-site-shell>
      <div className={s.wrap}>
        <SiteNav />
        <main>{children}</main>
        <footer className={s.footer}>
          <span>© LIZ PURRUCKER · EN · DE · ES</span>
          <span className={s.footerLinks}>
            <Link href="/impressum">Impressum</Link>
            <Link href="/privacy">Datenschutz</Link>
          </span>
        </footer>
      </div>
    </div>
  )
}
