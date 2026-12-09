'use client'

import { useState } from 'react'
import { MethodScene } from '../_shared/scenes'
import { cx } from '../_shared/ui'

type Phase = { title: string; text?: string; highlight?: boolean }

/** The five method forms assemble as you scroll; each phase card lights up when its form completes. */
export default function MethodSection({ phases }: { phases: Phase[] }) {
  const [done, setDone] = useState(0)

  return (
    <>
      <MethodScene className="block h-[190px] w-full border border-line" onStage={setDone} />
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3 p-0">
        {phases.map(({ title, text, highlight }, i) => {
          const lit = i < done
          const hot = highlight && lit
          return (
            <li
              key={title}
              className={cx(
                'border transition-[border-color,background-color,opacity] duration-500 motion-reduce:transition-none',
                hot ? 'border-accent bg-panel-hot' : lit ? 'border-primary bg-panel' : 'border-line bg-panel',
                !lit && 'opacity-55',
              )}
            >
              <div
                className={cx(
                  'flex justify-between gap-2 border-b border-dashed px-3 py-2 font-term text-xl transition-colors duration-500',
                  hot ? 'border-accent text-accent' : lit ? 'border-line text-primary' : 'border-line text-muted',
                )}
              >
                <span>[{i + 1}] {title}</span>
                <span aria-hidden="true">{lit ? '■' : '□'}</span>
              </div>
              <div className={cx('px-3 py-3.5 text-[15px] leading-[1.5]', hot && 'text-accent-fg')}>{text}</div>
            </li>
          )
        })}
      </ol>
    </>
  )
}
