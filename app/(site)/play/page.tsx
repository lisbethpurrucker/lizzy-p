import type { Metadata } from 'next'
import { ui, cx, type Dither } from '../_shared/ui'

export const metadata: Metadata = {
  title: 'Play — Liz Purrucker',
  description: 'Experiments with no brief and no client, and the Studio Pilz installations.',
}

const EXPERIMENTS: { title: string; text: string; tex: Dither }[] = [
  { title: 'Animating', text: 'Teaching myself to animate. Unfinished work, on purpose.', tex: 'dither-1' },
  { title: 'Creating', text: 'Things at the intersection of tech and art.', tex: 'dither-2' },
  { title: 'Generative sketches', text: 'p5.js and three.js experiments. [ADD]', tex: 'dither-3' },
  { title: 'TouchDesigner', text: 'Visual systems for screens and rooms. [ADD]', tex: 'dither-1' },
]

export default function Play() {
  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.eyebrow}>/PLAY // NO BRIEF, NO CLIENT</div>
        <h1 className={ui.pageTitle}>PLAY.</h1>
        <p className={cx(ui.pageIntro, 'max-w-[620px]')}>
          Where I make things that don&apos;t need a reason. The experiments here are how my client work stays strange.
        </p>
      </section>

      <section className="pb-[72px]">
        <a
          href="https://studiopilz.art"
          className="flex flex-wrap border border-accent bg-panel-hot text-accent-fg hover:text-accent-fg"
        >
          <div className="flex min-h-[320px] flex-[1_1_420px] items-end p-3 dither-2">
            <span className="bg-accent px-1.5 font-term text-lg text-on-fill">[ CRT INSTALLATION PHOTO ]</span>
          </div>
          <div className="flex flex-[1_1_420px] flex-col justify-center gap-4 p-9">
            <div className="font-term text-xl text-accent">FEATURED // STUDIO PILZ</div>
            <div className="font-poster text-[length:clamp(44px,5vw,56px)] leading-none text-strong">STUDIO PILZ</div>
            <p className="m-0 text-[17px] leading-[1.6]">
              The installation studio I run with Liam: CRT TVs, TouchDesigner and analog hardware, brought back into rooms and festivals.
            </p>
            <span className="font-code font-bold text-accent">visit studiopilz.art ►</span>
          </div>
        </a>
      </section>

      <section className="flex flex-col gap-7 pb-24">
        <h2 className={cx(ui.h2Base, 'text-5xl')}>Experiments</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-5">
          {EXPERIMENTS.map(({ title, text, tex }) => (
            <a key={title} href="#" className="group flex flex-col gap-3 text-fg hover:text-fg">
              <div className={cx(ui.shot, tex, 'h-[220px]')}>
                <span className={ui.placeholder}>[ PREVIEW ]</span>
              </div>
              <div className="font-code text-[22px] font-bold text-primary group-hover:text-strong">{title}</div>
              <div className="text-[15px] leading-[1.5]">{text}</div>
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
