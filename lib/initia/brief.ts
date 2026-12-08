/*
 * Ask Initia: the questions and the brief's shape, shared by the browser and the API routes.
 * No runtime dependencies, so the client bundle stays small (the Zod schema lives in schema.ts).
 */

export const QUESTIONS = [
  { id: 'q1', short: 'What are you building?', ask: 'What are you building, in one sentence?' },
  { id: 'q2', short: 'Who is it for?', ask: 'Who is it for? Who would use it first?' },
  {
    id: 'q3',
    short: 'Where are you right now?',
    ask: 'Where are you right now?',
    options: ['idea', 'raising', 'raised', 'bootstrapped'],
  },
  {
    id: 'q4',
    short: 'What exists already?',
    ask: 'What exists already?',
    options: ['designs', 'code', 'users', 'nothing yet'],
  },
  { id: 'q5', short: 'When would you like to launch?', ask: 'When would you like to launch?' },
] as const

export const ANSWER_MAX = 600

export type NextStep = 'init_sprint' | 'talk_to_users' | 'not_ready'

export type Brief = {
  language: string
  needs_more_info: boolean
  clarifying_question: string | null
  idea: string
  first_users: string
  mvp_scope: { build_first: string[]; leave_out_for_now: string[] }
  risks: string[]
  stage_summary: string
  next_step: { type: NextStep; why: string }
}

export const NEXT_STEP_LABEL: Record<NextStep, string> = {
  init_sprint: 'Init Sprint: ready to scope and prototype',
  talk_to_users: 'Talk to 10 potential users first',
  not_ready: 'Not ready to build yet',
}

/** Plain-text / Markdown version of the brief, for copy, download and email. */
export function briefToMarkdown(brief: Brief, answers?: string[]): string {
  const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n')
  const parts = [
    '# Initia brief',
    `## The idea\n${brief.idea}`,
    `## First users\n${brief.first_users}`,
    `## MVP scope\nBuild first:\n${list(brief.mvp_scope.build_first)}` +
      (brief.mvp_scope.leave_out_for_now.length ? `\n\nLeave out for now:\n${list(brief.mvp_scope.leave_out_for_now)}` : ''),
    `## Biggest risks to test first\n${list(brief.risks)}`,
    `## Where you are\n${brief.stage_summary}`,
    `## Honest next step\n${NEXT_STEP_LABEL[brief.next_step.type]}\n${brief.next_step.why}`,
  ]
  if (answers?.length) {
    const qa = answers.map((a, i) => `${QUESTIONS[i]?.short ?? 'Follow-up'}\n${a}`).join('\n\n')
    parts.push(`## Your answers\n${qa}`)
  }
  parts.push('---\nWritten by Initia, an AI on lisbethpurrucker.com. It can be wrong and is not legal or financial advice.')
  return parts.join('\n\n')
}
