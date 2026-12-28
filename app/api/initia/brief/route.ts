import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { BriefRequestSchema, BriefSchema, clampBrief } from '@/lib/initia/schema'
import { SYSTEM_PROMPT, buildUserMessage } from '@/lib/initia/prompt'
import { checkRateLimit, clientIp, json, sameOrigin } from '@/lib/initia/guard'

/*
 * POST /api/initia/brief: five (or six) answers in, one validated brief out.
 * Nothing is stored and answer text is never logged: only status codes and timings.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const PRIMARY = 'claude-sonnet-5-5'
const FALLBACK = 'claude-haiku-5-5'
/** A short brief needs little reasoning; raise to 'medium' if briefs feel shallow. */
const EFFORT = 'low' as const
/** Room for adaptive thinking plus the brief, so it's never cut off. */
const MAX_TOKENS = 4000

const client = new Anthropic({ maxRetries: 0 })

const BOOK = 'Something went wrong on my side. You can try again, or book a call with Lisbeth instead.'

type Outcome = { brief: ReturnType<typeof clampBrief> } | { refused: true } | { failed: true }

async function writeBrief(model: string, user: string, timeout: number): Promise<Outcome> {
  const response = await client.beta.messages.parse(
    {
      model,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: user }],
      output_config: { effort: EFFORT, format: betaZodOutputFormat(BriefSchema) },
      // On Sonnet, let the API retry a safety decline on another model by itself.
      ...(model === PRIMARY ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    },
    { timeout },
  )
  if (response.stop_reason === 'refusal') return { refused: true }
  if (response.stop_reason === 'max_tokens' || !response.parsed_output) return { failed: true }
  return { brief: clampBrief(response.parsed_output) }
}

/** Server-side errors and timeouts are worth one more try on the fallback model; bad requests aren't. */
const retryable = (e: unknown) =>
  e instanceof Anthropic.APIConnectionError ||
  e instanceof Anthropic.RateLimitError ||
  e instanceof Anthropic.InternalServerError ||
  (e instanceof Anthropic.APIError && (e.status ?? 0) >= 500)

export async function POST(req: Request) {
  const started = Date.now()
  const done = (status: number, body: unknown, model?: string) => {
    console.info(`[initia] brief ${status} in ${Date.now() - started}ms${model ? ` (${model})` : ''}`)
    return json(body, status)
  }

  if (!sameOrigin(req)) return done(403, { error: 'Not allowed.' })

  let input
  try {
    input = BriefRequestSchema.parse(await req.json())
  } catch {
    return done(400, { error: 'Please answer each question in 1 to 600 characters.' })
  }

  const limit = await checkRateLimit('brief', clientIp(req))
  if (limit === 'limited') {
    return done(429, { error: "That's a lot of briefs in a short time. Please try again later, or book a call with Lisbeth." })
  }
  if (limit === 'unavailable' || (!process.env.ANTHROPIC_API_KEY && process.env.NODE_ENV === 'production')) {
    return done(503, { error: "Initia isn't available right now. Book a call with Lisbeth instead." })
  }

  const user = buildUserMessage(input.answers, input.followUp)

  let outcome: Outcome
  let model = PRIMARY
  try {
    outcome = await writeBrief(PRIMARY, user, 30_000)
    if ('failed' in outcome) {
      model = FALLBACK
      outcome = await writeBrief(FALLBACK, user, 20_000)
    }
  } catch (e) {
    if (!retryable(e)) {
      return done(502, { error: BOOK }, `${model} ${e instanceof Anthropic.APIError ? e.status : 'error'}`)
    }
    try {
      model = FALLBACK
      outcome = await writeBrief(FALLBACK, user, 20_000)
    } catch (e2) {
      return done(502, { error: BOOK }, `${model} ${e2 instanceof Anthropic.APIError ? e2.status : 'error'}`)
    }
  }

  if ('refused' in outcome) {
    return done(422, { error: "I can't write a brief for that. Tell me about the product you'd like to build." }, model)
  }
  if ('failed' in outcome) return done(502, { error: BOOK }, model)
  return done(200, { brief: outcome.brief }, model)
}
