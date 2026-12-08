import type { Metadata } from 'next'
import s from '../site.module.css'
import l from '../legal.module.css'
import Todo from '../_shared/Todo'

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
            <Todo>Street and number</Todo><br />
            <Todo>Postcode</Todo> <Todo>City</Todo><br />
            Germany
          </address>
        </section>

        <section className={l.block}>
          <h2 className={l.h2}>Contact</h2>
          <p className={l.p}>
            <span className={l.label}>Email:</span> <Todo>email address</Todo><br />
            <span className={l.label}>Phone:</span> <Todo>phone number</Todo>
          </p>
        </section>

        <section className={l.block}>
          <h2 className={l.h2}>VAT ID</h2>
          <p className={l.p}>
            VAT identification number according to § 27a of the German VAT Act (UStG): <Todo>DE…</Todo>
          </p>
          <p className={l.p}>
            or, if you have no VAT ID: Business identification number (W-IdNr.): <Todo>DE…-00001</Todo>
          </p>
        </section>

        <section className={l.block}>
          <h2 className={l.h2}>Responsible for editorial content according to § 18 (2) MStV</h2>
          <p className={l.p}>Lisbeth Purrucker, <Todo>address as above</Todo></p>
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
