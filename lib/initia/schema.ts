import { z } from 'zod'
import { ANSWER_MAX, NEXT_STEPS } from './brief'

/*
 * The brief the model must return (sent as a structured-output JSON schema).
 * Length limits are applied after parsing (clampBrief) rather than in the schema,
 * so a slightly long answer gets trimmed instead of failing the whole request.
 */
export const BriefSchema = z.object({
  language: z.string().describe('ISO code of the founder\'s language, e.g. en, de, es'),
  needs_more_info: z.boolean(),
  clarifying_question: z.string().nullable(),
  problem: z.string().describe('who has the problem and why it matters'),
  idea: z.string().describe('the product in one sentence'),
  success: z.string().describe('the first signal that it works'),
  mvp_scope: z.object({
    build_first: z.array(z.string()).describe('3-5 core features for a first version'),
    leave_out_for_now: z.array(z.string()).describe('1-3 things to leave out for now'),
  }),
  risks: z.array(z.string()).describe('the 2-3 assumptions to test first'),
  stage_summary: z.string(),
  next_step: z.object({
    type: z.enum(NEXT_STEPS),
    why: z.string(),
  }),
})

export type ParsedBrief = z.infer<typeof BriefSchema>

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)

/** Enforce the handover's limits (max 5 / 3 / 3 items) and keep every field a sane length. */
export function clampBrief(b: ParsedBrief): ParsedBrief {
  return {
    language: cut(b.language, 12),
    needs_more_info: b.needs_more_info,
    clarifying_question: b.clarifying_question ? cut(b.clarifying_question, 300) : null,
    problem: cut(b.problem, 800),
    idea: cut(b.idea, 800),
    success: cut(b.success, 800),
    mvp_scope: {
      build_first: b.mvp_scope.build_first.slice(0, 5).map((s) => cut(s, 300)),
      leave_out_for_now: b.mvp_scope.leave_out_for_now.slice(0, 3).map((s) => cut(s, 300)),
    },
    risks: b.risks.slice(0, 3).map((s) => cut(s, 400)),
    stage_summary: cut(b.stage_summary, 800),
    next_step: { type: b.next_step.type, why: cut(b.next_step.why, 800) },
  }
}

const answer = z.string().trim().min(1).max(ANSWER_MAX)

/** POST /api/initia/brief */
export const BriefRequestSchema = z.object({
  answers: z.array(answer).min(5).max(6),
  /** The clarifying question Initia asked, when a 6th answer is included. */
  followUp: z.string().trim().max(300).optional(),
  locale: z.string().max(35).optional(),
})

/** A brief coming back from the browser (send route): same shape, strict size limits. */
const short = (n: number) => z.string().max(n)
export const ClientBriefSchema = z.object({
  language: short(12),
  needs_more_info: z.boolean(),
  clarifying_question: short(300).nullable(),
  problem: short(800),
  idea: short(800),
  success: short(800),
  mvp_scope: z.object({
    build_first: z.array(short(300)).max(5),
    leave_out_for_now: z.array(short(300)).max(3),
  }),
  risks: z.array(short(400)).max(3),
  stage_summary: short(800),
  next_step: z.object({ type: z.enum(NEXT_STEPS), why: short(800) }),
})

/** POST /api/initia/send */
export const SendRequestSchema = z.object({
  brief: ClientBriefSchema,
  answers: z.array(answer).min(5).max(6),
  name: z.string().trim().min(1).max(100),
  email: z.email().max(200),
  consent: z.literal(true),
  /** Honeypot: humans never see this field, so it must stay empty. */
  website: z.string().max(200).optional(),
})
