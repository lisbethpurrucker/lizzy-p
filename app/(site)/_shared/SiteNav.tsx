'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import s from '../site.module.css'
import ThemeToggle from './ThemeToggle'

const LINKS = [
  { href: '/', label: '/work' },
  { href: '/play', label: '/play' },
  { href: '/film', label: '/film' },
  { href: '/notes', label: '/notes' },
  { href: '/words', label: '/words' },
  { href: '/#about', label: '/about' },
]

export default function SiteNav() {
  const pathname = usePathname()

  return (
    <nav className={s.nav} aria-label="Main navigation">
      <Link href="/" className={s.logo}>liz▣purrucker</Link>
      <div className={s.navLinks}>
        {LINKS.map(({ href, label }) => (
          <Link
            key={label}
            href={href}
            className={s.navLink}
            aria-current={pathname === href ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </div>
      <ThemeToggle className={s.themeBtn} darkIcon={"☀\uFE0E"} lightIcon="☾" />
      <Link href="/#contact" className={s.navCta}>
        {/* one inline wrapper: flex items would swallow the spaces around the hidden part */}
        <span>BOOK<span className={s.ctaLong}> A CALL</span> ►</span>
      </Link>
    </nav>
  )
}
