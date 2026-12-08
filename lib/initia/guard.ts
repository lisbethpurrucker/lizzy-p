import 'server-only'
import { createHash } from 'node:crypto'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

/*
 * Abuse protection for the Ask Initia routes: per-IP rate limits in Upstash Redis.
 * The IP is hashed with a secret salt before it's used as a key, and keys expire
 * with their window (at most 24 hours), as the privacy policy says.
 *
 * Accepts the Upstash names or the Vercel KV names that the Marketplace integration sets.
 */
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
const redis = url && token ? new Redis({ url, token }) : null

const limiter = (prefix: string, tokens: number, window: '1 h' | '24 h') =>
  redis &&
  new Ratelimit({
    redis,
    prefix: `initia:${prefix}`,
    // Fixed windows keep every key's lifetime equal to its window.
    limiter: Ratelimit.fixedWindow(tokens, window),
  })

const LIMITS = {
  brief: [limiter('brief:h', 5, '1 h'), limiter('brief:d', 20, '24 h')],
  send: [limiter('send:h', 3, '1 h'), limiter('send:d', 10, '24 h')],
}

export type Limit = 'ok' | 'limited' | 'unavailable'

let warned = false

export async function checkRateLimit(kind: keyof typeof LIMITS, ip: string): Promise<Limit> {
  if (!redis) {
    // Never run the paid model unprotected in production; allow local development.
    if (process.env.NODE_ENV === 'production') return 'unavailable'
    if (!warned) console.warn('[initia] Upstash Redis is not configured: rate limiting is off (dev only)')
    warned = true
    return 'ok'
  }
  const id = createHash('sha256')
    .update(`${process.env.INITIA_IP_SALT ?? 'initia'}:${ip}`)
    .digest('hex')
    .slice(0, 32)
  try {
    const results = await Promise.all(LIMITS[kind].map((l) => l!.limit(id)))
    return results.every((r) => r.success) ? 'ok' : 'limited'
  } catch {
    return 'unavailable'
  }
}

export function clientIp(req: Request): string {
  return (
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  )
}

/** Reject cross-site form posts: browsers always send Origin on POST from another site. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === (req.headers.get('x-forwarded-host') ?? req.headers.get('host'))
  } catch {
    return false
  }
}

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
