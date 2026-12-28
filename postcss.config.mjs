// Tailwind v4 for the redesigned pages. Autoprefixer keeps the vendor
// prefixes Next adds by default (a custom PostCSS config replaces Next's),
// which the older pages rely on (e.g. -webkit-backdrop-filter for Safari).
export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: { flexbox: 'no-2009' },
  },
}
