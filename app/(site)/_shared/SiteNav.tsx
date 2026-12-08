'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ThemeToggle from './ThemeToggle'
import { CALENDLY_URL } from './links'

const LINKS = [
  { href: '/', label: '/work' },
  { href: '/play', label: '/play' },
  { href: '/film', label: '/film' },
  { href: '/notes', label: '/notes' },
  { href: '/words', label: '/words' },
  { href: '/#about', label: '/about' },
]

const tap = 'pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center'

export default function SiteNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Main navigation"
      className={[
        'flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-line py-6 font-term text-[22px]',
        // Phones: row 1 logo / theme / CTA, row 2 links (scroll sideways if they don't fit)
        "max-md:grid max-md:grid-cols-[1fr_auto_auto] max-md:gap-3 max-md:pt-4 max-md:pb-1 max-md:[grid-template-areas:'logo_theme_cta'_'links_links_links']",
      ].join(' ')}
    >
      <Link
        href="/"
        className={`font-code text-[22px] font-bold text-primary hover:text-primary max-md:text-lg max-md:[grid-area:logo] max-[380px]:text-base ${tap}`}
      >
        liz▣purrucker
      </Link>

      <div className="flex flex-wrap gap-6 max-md:flex-nowrap max-md:justify-between max-md:gap-[18px] max-md:overflow-x-auto max-md:text-xl max-md:[grid-area:links] max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden">
        {LINKS.map(({ href, label }) => (
          <Link
            key={label}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={`whitespace-nowrap aria-[current=page]:text-strong ${tap}`}
          >
            {label}
          </Link>
        ))}
      </div>

      <ThemeToggle
        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-line bg-transparent text-xl text-primary hover:text-strong max-md:[grid-area:theme]"
        darkIcon={'☀︎'}
        lightIcon="☾"
      />

      <a
        href={CALENDLY_URL}
        className="inline-flex min-h-11 items-center whitespace-nowrap bg-accent px-[18px] font-code text-[15px] font-bold text-on-fill hover:text-on-fill max-md:px-3.5 max-md:text-[13px] max-md:[grid-area:cta]"
      >
        {/* one inline wrapper: flex items would swallow the spaces around the hidden part */}
        <span>
          BOOK<span className="max-[380px]:hidden"> A CALL</span> ►
        </span>
      </a>
    </nav>
  )
}
