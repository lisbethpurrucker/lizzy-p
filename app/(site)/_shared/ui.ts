/*
 * Shared Tailwind class recipes for the redesigned pages.
 * Colours are theme tokens from site.css (ground, panel, line, fg, primary, accent, ...).
 */

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

export const ui = {
  wrap: 'mx-auto max-w-[1280px] px-8 max-sm:px-5',

  eyebrow: 'font-term text-[22px] text-accent',
  /** Section heading without a size, for headings that set their own */
  h2Base: 'm-0 font-poster font-normal leading-none uppercase text-accent',
  h2: 'm-0 font-poster font-normal text-[length:clamp(42px,6vw,64px)] leading-none uppercase tracking-[0.01em] text-accent',
  pageHead: 'flex flex-col gap-5 pt-16 pb-12',
  pageTitle: 'm-0 font-poster font-normal text-[length:clamp(72px,11vw,160px)] leading-[0.88] text-accent',
  /** Add a max-w-* per page */
  pageIntro: 'm-0 text-xl leading-[1.55]',

  /** Bottom-left label on a dithered placeholder image */
  placeholder: 'bg-primary px-1.5 text-ground',
  /** Dithered placeholder image box (add a dither-1/2/3 and a height) */
  shot: 'flex items-end border border-line p-2.5 font-term text-lg',

  btnPrimary:
    'inline-flex min-h-[52px] items-center bg-primary px-[26px] font-code font-bold text-on-fill hover:text-on-fill',
  btnAccent:
    'inline-flex min-h-[52px] items-center bg-accent px-[30px] font-code font-bold text-on-fill hover:text-on-fill',
  btnGhost:
    'inline-flex min-h-[52px] items-center border border-primary px-[26px] font-term text-2xl text-primary hover:text-primary',
  /** Plain button reset for <button> styled as text */
  btnBare: 'cursor-pointer border-0 bg-transparent p-0 font-[inherit]',

  /** Long-form legal text */
  legal: {
    article: 'flex max-w-[760px] flex-col gap-10 pb-24 max-sm:gap-8',
    block: 'flex flex-col gap-3',
    h2: 'm-0 font-code text-[22px] font-bold leading-[1.3] text-primary',
    p: 'm-0 text-[17px] leading-[1.65] [overflow-wrap:anywhere] max-sm:text-base',
    list: 'm-0 flex list-disc flex-col gap-2 pl-[1.2em] text-[17px] leading-[1.65] max-sm:text-base',
    label: 'font-semibold text-strong',
    todo: 'bg-accent/15 px-1 text-strong outline-1 outline-dashed outline-accent',
  },
} as const

export const dithers = ['dither-1', 'dither-2', 'dither-3'] as const
export type Dither = (typeof dithers)[number]
