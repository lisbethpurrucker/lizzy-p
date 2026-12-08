import type { Metadata } from 'next'
import s from '../site.module.css'
import l from '../legal.module.css'

export const metadata: Metadata = {
  title: 'Impressum — Liz Purrucker',
  description: 'Legal notice for lisbethpurrucker.com.',
}

export default function Impressum() {
  return (
    <>
      <section className={s.pageHead}>
        <div className={s.eyebrow}>/IMPRESSUM // LEGAL NOTICE</div>
        <h1 className={s.pageTitle}>IMPRESSUM.</h1>
      </section>

      <article className={l.legal}>
        <section className={l.block}>
          <h2 className={l.h2}>Information according to § 5 DDG (Digitale-Dienste-Gesetz)</h2>
          <address className={`${l.p} ${l.address}`}>
            Lisbeth Purrucker<br />
            Merianstr. 7<br />
            69168 Wiesloch<br />
            Germany
          </address>
        </section>

        <section className={l.block}>
          <h2 className={l.h2}>Contact</h2>
          <p className={l.p}>
            <span className={l.label}>Email:</span> <a href="mailto:lisbethpurrucker@gmail.com">lisbethpurrucker@gmail.com</a><br />
            <span className={l.label}>Phone:</span> <a href="tel:+4915221537608">+49 1522 1537608</a>
          </p>
        </section>

        <section className={l.block}>
          <h2 className={l.h2}>VAT ID</h2>
          <p className={l.p}>
            VAT identification number according to § 27a of the German VAT Act (UStG): DE363986821
          </p>
        </section>

        <section className={l.block}>
          <h2 className={l.h2}>Responsible for editorial content according to § 18 (2) MStV</h2>
          <p className={l.p}>Lisbeth Purrucker, Merianstr. 7, 69168 Wiesloch, Germany</p>
        </section>

        <section className={l.block}>
          <h2 className={l.h2}>Consumer dispute resolution</h2>
          <p className={l.p}>
            I am neither obliged nor willing to take part in dispute resolution proceedings before a consumer arbitration board.
          </p>
        </section>
      </article>
    </>
  )
}
