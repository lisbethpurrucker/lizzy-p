'use client'

/*
 * Pass icons with U+FE0E (text presentation) so iOS doesn't draw ☀ as an emoji.
 *
 * Flips data-theme on <html> and remembers it, same key as the site Nav.
 * The icon is chosen in CSS from data-theme, so server and client render the same markup.
 */
export default function ThemeToggle({ className, darkIcon, lightIcon }: {
  className?: string
  darkIcon: string
  lightIcon: string
}) {
  function toggle() {
    const root = document.documentElement
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
    root.setAttribute('data-theme', next)
    try { localStorage.setItem('theme', next) } catch { /* private mode */ }
  }

  return (
    <button type="button" className={className} onClick={toggle} aria-label="Switch between light and dark mode">
      <span data-when="dark" aria-hidden="true">{darkIcon}</span>
      <span data-when="light" aria-hidden="true">{lightIcon}</span>
    </button>
  )
}
