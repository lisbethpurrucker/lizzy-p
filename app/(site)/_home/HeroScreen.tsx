'use client'

import { useState } from 'react'
import { HeroScene, type HeroPattern } from '../_shared/scenes'
import { cx } from '../_shared/ui'

const SWATCHES: (HeroPattern & { label: string; fade: string })[] = [
  { dither: 'dither-1', density: 1, label: 'Fine dots', fade: '' },
  { dither: 'dither-2', density: 1, label: 'Coarse dots', fade: '' },
  { dither: 'dither-3', density: 1, label: 'Checker', fade: '' },
  { dither: 'dither-1', density: 0.6, label: 'Fine dots, 60%', fade: 'opacity-60' },
  { dither: 'dither-2', density: 0.4, label: 'Coarse dots, 40%', fade: 'opacity-40' },
  { dither: 'dither-3', density: 0.3, label: 'Checker, 30%', fade: 'opacity-30' },
]

const screenLabel = 'absolute font-term text-lg max-sm:text-base'

/** The hero's 3D window, with the dither swatches beside it as render-mode buttons. */
export default function HeroScreen() {
  const [active, setActive] = useState<number | null>(null)
  const pattern = active === null ? null : SWATCHES[active]

  return (
    <div className="flex min-w-0 flex-[1_1_520px] gap-3">
      <div role="group" aria-label="Render Initia as a dither pattern" className="flex w-11 shrink-0 flex-col gap-3 max-sm:hidden">
        {SWATCHES.map((sw, i) => {
          const on = active === i
          return (
            <button
              key={sw.label}
              type="button"
              aria-pressed={on}
              aria-label={`${sw.label}${on ? ' (click again for points)' : ''}`}
              title={sw.label}
              onClick={() => setActive(on ? null : i)}
              className={cx(
                'relative h-11 cursor-pointer border p-0 transition-[border-color,translate] duration-150 hover:-translate-x-0.5',
                'motion-reduce:transition-none',
                on ? 'border-accent outline-2 outline-offset-2 outline-accent' : 'border-line hover:border-primary',
              )}
            >
              <span aria-hidden="true" className={cx('absolute inset-0', sw.dither, sw.fade)} />
            </button>
          )
        })}
      </div>
      <div id="initia" className="relative min-h-[520px] flex-1 border border-primary bg-panel screen-grid max-sm:min-h-[420px]">
        <div className={cx(screenLabel, 'top-2.5 left-3 text-dim')}>
          INITIA.SYS // {pattern ? `RENDER ${pattern.dither.toUpperCase()} · ${Math.round(pattern.density * 100)}%` : 'ASSEMBLING'}
        </div>
        <div className={cx(screenLabel, 'top-2.5 right-3 text-accent')}>● LIVE 3D</div>
        <HeroScene
          pattern={pattern}
          className="absolute inset-x-0 top-9 block h-[calc(100%-72px)] w-full cursor-crosshair"
        />
        <div className={cx(screenLabel, 'bottom-2.5 left-3 text-dim')}>
          SCROLL TO ASSEMBLE ↓<span className="pointer-coarse:hidden"> · MOVE TO TILT</span>
        </div>
        <div className={cx(screenLabel, 'right-3 bottom-2.5 text-dim max-sm:hidden')}>v.2026</div>
      </div>
    </div>
  )
}
