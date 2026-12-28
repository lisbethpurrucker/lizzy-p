'use client'

import { useEffect, useState } from 'react'
import { cx } from '../_shared/ui'

const TEXT = 'IDEA ▸\nINVESTABLE.'
const START_MS = 450
const CHAR_MS = 75
const PAUSE_AFTER = '▸' // a short beat before the second line, like someone thinking

/**
 * "IDEA ▸ INVESTABLE." types itself out behind a block cursor, which goes away when it
 * is done (the logo already blinks); then the headline and pitch fade in. The untyped rest is rendered invisibly, so nothing shifts while typing.
 */
export default function TypedHeadline({ headline, pitch }: { headline: string; pitch: string }) {
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(TEXT.length)
      return
    }
    let i = 0
    let timer: ReturnType<typeof setTimeout>
    const step = () => {
      i++
      setTyped(i)
      if (i < TEXT.length) timer = setTimeout(step, TEXT[i - 1] === PAUSE_AFTER ? CHAR_MS * 5 : CHAR_MS)
    }
    timer = setTimeout(step, START_MS)
    return () => clearTimeout(timer)
  }, [])

  const done = typed >= TEXT.length
  return (
    <>
      {/* Server HTML starts with nothing typed; without JavaScript, show it all. */}
      <noscript
        dangerouslySetInnerHTML={{ __html: '<style>[data-typed-rest]{visibility:visible!important}[data-pitch]{opacity:1!important;transform:none!important}</style>' }}
      />
      <h1
        aria-label="Idea to investable."
        className="m-0 font-poster text-[length:clamp(60px,8vw,112px)] font-normal leading-[0.92] text-accent"
      >
        <span aria-hidden="true">
          {lines(TEXT.slice(0, typed))}
          <span
            className={cx(
              'relative z-[1] -mr-[0.42em] inline-block h-[0.74em] w-[0.42em] translate-y-[0.04em] bg-accent align-baseline',
              done && 'hidden',
            )}
          />
          <span data-typed-rest="" className="invisible">{lines(TEXT.slice(typed))}</span>
        </span>
      </h1>
      <div
        data-pitch=""
        className={cx(
          'flex max-w-[560px] flex-col gap-3 transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none',
          done ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
        )}
      >
        <p className="m-0 font-code text-[length:clamp(24px,2.6vw,32px)] leading-[1.2] font-bold text-strong">{headline}</p>
        <p className="m-0 text-[19px] leading-[1.55]">{pitch}</p>
      </div>
    </>
  )
}

function lines(text: string) {
  return text.split('\n').flatMap((part, i) => (i ? [<br key={i} />, part] : [part]))
}
