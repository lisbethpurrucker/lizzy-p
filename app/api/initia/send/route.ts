import { Resend } from 'resend'
import { SendRequestSchema } from '@/lib/initia/schema'
import { briefToMarkdown, type Brief } from '@/lib/initia/brief'
import { checkRateLimit, clientIp, json, sameOrigin } from '@/lib/initia/guard'

/*
 * POST /api/initia/send: the founder pressed "Send this to Lisbeth" and gave consent.
 * Emails the brief to Lisbeth (reply-to the founder) and a copy to the founder. Nothing is stored.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const CALENDLY_URL = process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/lisbethpurrucker/30min'
const FROM = process.env.INITIA_FROM_EMAIL || 'Initia <initia@lisbethpurrucker.com>'

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const asHtml = (text: string) =>
  `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;white-space:pre-wrap;color:#14151f">${escapeHtml(text)}</div>`

/** One line, no control characters: safe for a subject or a display name. */
const oneLine = (s: string, n: number) => s.replace(/[\r\n\t]+/g, ' ').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n)

export async function POST(req: Request) {
  const started = Date.now()
  const done = (status: number, body: unknown) => {
    console.info(`[initia] send ${status} in ${Date.now() - started}ms`)
    return json(body, status)
  }

  if (!sameOrigin(req)) return done(403, { error: 'Not allowed.' })

  let input
  try {
    input = SendRequestSchema.parse(await req.json())
  } catch {
    return done(400, { error: 'Please add your name and a valid email, and tick the consent box.' })
  }

  // Bots fill every field. Pretend it worked and send nothing.
  if (input.website) return done(200, { ok: true })

  const limit = await checkRateLimit('send', clientIp(req))
  if (limit === 'limited') return done(429, { error: 'Too many sends in a short time. Please try again later.' })

  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.INITIA_TO_EMAIL
  if (limit === 'unavailable' || !apiKey || !to) {
    return done(503, { error: "Sending isn't available right now. Copy your brief and book a call instead." })
  }

  const resend = new Resend(apiKey)
  const brief = input.brief as Brief
  const name = oneLine(input.name, 100)
  const markdown = briefToMarkdown(brief, input.answers)

  const forLiz = `New Initia brief from ${name} <${input.email}>\nReply to this email to answer them.\n\n${markdown}`
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    replyTo: input.email,
    subject: `Initia brief: ${oneLine(brief.idea, 60)}`,
    text: forLiz,
    html: asHtml(forLiz),
  })
  if (error) return done(502, { error: "I couldn't send it just now. Please try again, or book a call instead." })

  const forFounder =
    `Hi ${name},\n\nhere is your Initia brief. It's yours to keep. Lisbeth has a copy too and will reply to this address.\n` +
    `Want to talk it through sooner? Book a call: ${CALENDLY_URL}\n\n${markdown}`
  const copy = await resend.emails.send({
    from: FROM,
    to: input.email,
    replyTo: to,
    subject: 'Your Initia brief',
    text: forFounder,
    html: asHtml(forFounder),
  })

  return done(200, { ok: true, copySent: !copy.error })
}
