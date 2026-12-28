import type { Metadata } from 'next'
import { ui } from '../_shared/ui'
import Todo from '../_shared/Todo'

export const metadata: Metadata = {
  title: 'Privacy policy — Lisbeth Purrucker',
  description: 'How lisbethpurrucker.com handles personal data.',
}

export default function Privacy() {
  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.eyebrow}>/PRIVACY // DATENSCHUTZ</div>
        <h1 className={ui.pageTitle}>PRIVACY.</h1>
      </section>

      <article className={ui.legal.article}>
        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>1. Who is responsible</h2>
          <p className={ui.legal.p}>
            The controller under the GDPR is Lisbeth Purrucker, Merianstr. 7, 69168 Wiesloch, Germany,{' '}
            <a href="mailto:lisbethpurrucker@gmail.com">lisbethpurrucker@gmail.com</a>. Contact me at that address for any privacy question.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>2. Overview</h2>
          <p className={ui.legal.p}>
            I process personal data only as far as needed to run this website, answer enquiries and provide Ask Initia. I
            do not sell data and do not use it for advertising.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>3. Hosting and server logs</h2>
          <p className={ui.legal.p}>
            This site is hosted by Vercel Inc., USA. When you visit, technical data is processed automatically: IP
            address, date and time, page requested, browser and operating system, referrer. This is necessary to deliver
            the site securely (Art. 6(1)(f) GDPR, legitimate interest in a secure, working website). Logs are deleted
            after <Todo>30</Todo> days. Vercel processes data on my behalf under a data processing agreement; transfers
            to the USA are based on <Todo>the EU–US Data Privacy Framework / Standard Contractual Clauses – CHECK</Todo>.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>4. Content and images</h2>
          <p className={ui.legal.p}>
            Texts and images are managed with Sanity (Sanity AS, Norway) and may be delivered from Sanity&apos;s content
            network. Your browser then sends your IP address to Sanity to load them (Art. 6(1)(f) GDPR).{' '}
            <Todo>CHECK Sanity&apos;s data locations and transfer basis.</Todo>
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>5. Fonts</h2>
          <p className={ui.legal.p}>
            Fonts are hosted on this website&apos;s own server. No connection to Google or other font providers is made.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>6. Contact by email</h2>
          <p className={ui.legal.p}>
            If you email me, I process your email address, name and message to answer you (Art. 6(1)(b) GDPR for
            enquiries about working together, otherwise Art. 6(1)(f)). I delete correspondence when it is no longer
            needed, unless legal retention periods apply (e.g. for business letters and invoices under German commercial
            and tax law).
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>7. Ask Initia (AI brief)</h2>
          <p className={ui.legal.p}>
            Ask Initia is an AI assistant that turns your answers to five questions into a short brief about your
            product idea.
          </p>
          <ul className={ui.legal.list}>
            <li>
              <span className={ui.legal.label}>What is processed:</span> your answers, and your IP address for abuse protection.
            </li>
            <li>
              <span className={ui.legal.label}>AI provider:</span> your answers are sent to Anthropic PBC, USA, to generate the
              brief. Anthropic processes them on my behalf{' '}
              <Todo>CHECK: data processing terms, no use for model training, retention period, transfer basis</Todo>.
            </li>
            <li>
              <span className={ui.legal.label}>Storage:</span> I do not store your answers or the brief. They stay in your
              browser unless you choose to send them to me.
            </li>
            <li>
              <span className={ui.legal.label}>Abuse protection:</span> to limit misuse, your IP address is used for rate
              limiting and kept for at most <Todo>24 hours</Todo> (Upstash, <Todo>location – CHECK</Todo>) (Art. 6(1)(f)
              GDPR).
            </li>
            <li>
              <span className={ui.legal.label}>Sending the brief:</span> only if you press &ldquo;Send this to Lisbeth&rdquo; and
              confirm, your name, email, answers and the brief are emailed to me, and a copy to you, via Resend (
              <Todo>Resend, Inc., USA – CHECK transfer basis</Todo>). Legal basis: your request and steps before a
              possible contract (Art. 6(1)(b) GDPR). I keep these emails for <Todo>12</Todo> months unless we work
              together.
            </li>
            <li>
              <span className={ui.legal.label}>No automated decisions:</span> the brief is a suggestion. It has no legal effect
              and makes no decision about you (Art. 22 GDPR does not apply).
            </li>
            <li>
              Please don&apos;t enter personal data of other people or confidential information you don&apos;t want
              processed.
            </li>
          </ul>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>8. Booking a call (Calendly)</h2>
          <p className={ui.legal.p}>
            The &ldquo;Book a call&rdquo; button links to Calendly (Calendly LLC, USA). If you book, Calendly processes
            your data under its own privacy policy; I receive your name, email and the details you enter to prepare the
            call (Art. 6(1)(b) GDPR).
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>9. Essays from Substack</h2>
          <p className={ui.legal.p}>
            Essay titles on /words are loaded from my Substack feed by this website&apos;s server, so your browser does
            not connect to Substack. If you click through, Substack&apos;s privacy policy applies.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>10. Analytics <Todo>keep one option</Todo></h2>
          <p className={ui.legal.p}>
            <span className={ui.legal.label}>Option A – PostHog, without cookies:</span> I use PostHog (EU hosting,{' '}
            <Todo>CHECK provider details</Todo>) to understand how the site is used, in a cookieless configuration
            without storing information on your device. Data is processed in aggregated, pseudonymous form (Art. 6(1)(f)
            GDPR).
          </p>
          <p className={ui.legal.p}>
            <span className={ui.legal.label}>Option B – with consent:</span> I use <Todo>PostHog / Amplitude</Todo> only if you
            agree in the consent banner (§ 25 TDDDG, Art. 6(1)(a) GDPR). You can withdraw consent at any time via{' '}
            <Todo>link</Todo>.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>11. Error monitoring</h2>
          <p className={ui.legal.p}>
            To find and fix technical errors I use Sentry (Functional Software, Inc., USA). In case of an error,
            technical data (browser, page, error message, shortened IP address) is processed; form contents are not sent
            (Art. 6(1)(f) GDPR). <Todo>CHECK transfer basis and data region.</Todo>
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>12. Transfers outside the EU</h2>
          <p className={ui.legal.p}>
            Some providers named above are based in the USA. Transfers rely on the EU–US Data Privacy Framework where the
            provider is certified, otherwise on the EU Standard Contractual Clauses.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>13. Your rights</h2>
          <p className={ui.legal.p}>
            You have the right to access, rectification, erasure, restriction of processing, data portability and to
            object to processing based on legitimate interest (Art. 15–21 GDPR). You can withdraw consent at any time
            with effect for the future. You can also complain to a data protection supervisory authority, for example the
            one responsible for me: the State Commissioner for Data Protection and Freedom of Information
            Baden-Württemberg (LfDI BW),{' '}
            <a href="https://www.baden-wuerttemberg.datenschutz.de">www.baden-wuerttemberg.datenschutz.de</a>.
          </p>
        </section>

        <section className={ui.legal.block}>
          <h2 className={ui.legal.h2}>14. Changes</h2>
          <p className={ui.legal.p}>
            I update this policy when the website or the law changes. Last updated: <Todo>date</Todo>.
          </p>
        </section>
      </article>
    </>
  )
}
