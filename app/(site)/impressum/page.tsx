import type { Metadata } from 'next'
import { ui } from '../_shared/ui'

export const metadata: Metadata = {
  title: 'Impressum — Lisbeth Purrucker',
  description: 'Legal notice for lisbethpurrucker.com.',
}

export default function Impressum() {
  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.eyebrow}>/IMPRESSUM // LEGAL NOTICE</div>
        <h1 className={ui.pageTitle}>IMPRESSUM.</h1>
      </section>

      <article className={ui.legal.article}>
        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>Information according to § 5 DDG (Digitale-Dienste-Gesetz)</h2>
          <address className={`${ui.legal.p} not-italic`}>
            Lisbeth Purrucker<br />
            Merianstr. 7<br />
            69168 Wiesloch<br />
            Germany
          </address>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>Contact</h2>
          <p className={ui.legal.p}>
            <span className={ui.legal.label}>Email:</span> <a href="mailto:lisbethpurrucker@gmail.com">lisbethpurrucker@gmail.com</a><br />
            <span className={ui.legal.label}>Phone:</span> <a href="tel:+4915221537608">+49 1522 1537608</a>
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>VAT ID</h2>
          <p className={ui.legal.p}>
            VAT identification number according to § 27a of the German VAT Act (UStG): DE363986821
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>Responsible for editorial content according to § 18 (2) MStV</h2>
          <p className={ui.legal.p}>Lisbeth Purrucker, Merianstr. 7, 69168 Wiesloch, Germany</p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>Consumer dispute resolution</h2>
          <p className={ui.legal.p}>
            I am neither obliged nor willing to take part in dispute resolution proceedings before a consumer arbitration board.
          </p>
        </section>
      </article>
    </>
  )
}
