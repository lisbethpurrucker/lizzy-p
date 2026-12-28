'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { HeroScene } from '../_shared/scenes'
import { CALENDLY_URL } from '../_shared/links'
import { ui, cx } from '../_shared/ui'
import { ANSWER_MAX, NEXT_STEP_LABEL, QUESTIONS, briefToMarkdown, type Brief } from '@/lib/initia/brief'

/*
 * Ask Initia: five fixed questions in the browser, one API call for the brief.
 * Answers and the brief live only in this component's state until the founder
 * chooses to send them.
 */

type Stage = 'asking' | 'clarifying' | 'writing' | 'brief' | 'error'
type SendState = 'idle' | 'form' | 'sending' | 'sent' | 'error'

const INTRO =
  "Hi, I'm Initia. Answer five short questions and I'll turn your idea into a one-page brief you can keep, whether or not you work with Lisbeth."
const SMALL_PRINT =
  'Nothing is saved unless you press “Send this to Lisbeth”. Initia is an AI: it can be wrong, and it never gives legal or financial advice.'

export default function AskInitia({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [answers, setAnswers] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [stage, setStage] = useState<Stage>('asking')
  const [brief, setBrief] = useState<Brief | null>(null)
  const [followUp, setFollowUp] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [send, setSend] = useState<SendState>('idle')
  const [sendError, setSendError] = useState('')
  const [copied, setCopied] = useState(false)

  const dialog = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const log = useRef<HTMLDivElement>(null)

  const step = Math.min(answers.length, QUESTIONS.length)
  const question = QUESTIONS[step]
  // The figure assembles 20% further with each answer, and glows while the brief is written.
  const progress = stage === 'asking' ? answers.length / QUESTIONS.length : 1

  /* ── Dialog behaviour: scroll lock, Esc, focus trap, initial focus ── */
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    const t = window.setTimeout(() => (input.current ?? dialog.current)?.focus(), 30)

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !dialog.current) return
      const items = Array.from(
        dialog.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null)
      if (!items.length) return
      // Move focus ourselves on every Tab: Safari skips buttons and links by default, and
      // focus can drop to <body> when the focused button disappears (e.g. after sending).
      e.preventDefault()
      const at = items.indexOf(document.activeElement as HTMLElement)
      const next =
        at === -1 ? (e.shiftKey ? items.length - 1 : 0) : (at + (e.shiftKey ? -1 : 1) + items.length) % items.length
      items[next].focus()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      root.style.overflow = before
    }
  }, [open, onClose])

  // Keep the newest message in view.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [answers.length, stage, send])

  const requestBrief = useCallback(async (all: string[], asked?: string) => {
    setStage('writing')
    setError('')
    try {
      const res = await fetch('/api/initia/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: all, followUp: asked, locale: navigator.language }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.brief) {
        setError(data.error || 'Something went wrong. You can try again, or book a call with Lisbeth instead.')
        setStage('error')
        return
      }
      const b = data.brief as Brief
      setBrief(b)
      // One extra round if the answers were too vague, then show whatever Initia has.
      if (b.needs_more_info && b.clarifying_question && all.length === QUESTIONS.length) {
        setFollowUp(b.clarifying_question)
        setStage('clarifying')
        window.setTimeout(() => input.current?.focus(), 30)
      } else {
        setStage('brief')
      }
    } catch {
      setError("I couldn't reach the server. Check your connection and try again, or book a call with Lisbeth.")
      setStage('error')
    }
  }, [])

  function submit(e?: React.FormEvent) {
    e?.preventDefault()
    const value = draft.trim()
    if (!value) return
    const next = [...answers, value.slice(0, ANSWER_MAX)]
    setAnswers(next)
    setDraft('')
    if (stage === 'clarifying') {
      void requestBrief(next, followUp ?? undefined)
    } else if (next.length === QUESTIONS.length) {
      void requestBrief(next)
    } else {
      input.current?.focus()
    }
  }

  function retry() {
    void requestBrief(answers, answers.length > QUESTIONS.length ? followUp ?? undefined : undefined)
  }

  function startOver() {
    setAnswers([])
    setDraft('')
    setBrief(null)
    setFollowUp(null)
    setError('')
    setSend('idle')
    setStage('asking')
    window.setTimeout(() => input.current?.focus(), 30)
  }

  async function copyBrief() {
    if (!brief) return
    try {
      await navigator.clipboard.writeText(briefToMarkdown(brief, answers))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: download still works */
    }
  }

  function downloadBrief() {
    if (!brief) return
    const url = URL.createObjectURL(new Blob([briefToMarkdown(brief, answers)], { type: 'text/markdown;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'initia-brief.md'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function sendToLiz(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!brief) return
    const form = new FormData(e.currentTarget)
    setSend('sending')
    setSendError('')
    try {
      const res = await fetch('/api/initia/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief,
          answers,
          name: form.get('name'),
          email: form.get('email'),
          consent: form.get('consent') === 'on',
          website: form.get('website') || undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setSendError(data.error || "I couldn't send it just now. Please try again.")
        setSend('error')
        return
      }
      setSend('sent')
    } catch {
      setSendError("I couldn't reach the server. Please try again.")
      setSend('error')
    }
  }

  const asking = stage === 'asking' || stage === 'clarifying'

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="initia-title"
      tabIndex={-1}
      hidden={!open}
      className={cx(
        open ? 'flex' : 'hidden',
        'fixed inset-0 z-[100] flex-col overflow-hidden bg-ground font-body text-base leading-[normal] text-fg scanlines outline-none',
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-dashed border-line px-6 py-3 max-sm:px-4">
        <h2 id="initia-title" className="m-0 font-term text-[22px] font-normal text-primary">
          &gt; ask_initia(){' '}
          <span className="text-dim">
            {stage === 'asking' ? `STEP ${Math.min(step + 1, QUESTIONS.length)} / ${QUESTIONS.length}` : stage === 'clarifying' ? 'ONE MORE' : 'BRIEF'}
          </span>
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-line bg-transparent px-3.5 font-term text-xl text-primary hover:text-strong"
        >
          <span aria-hidden="true">✕</span> CLOSE <span className="text-dim max-sm:hidden">[ESC]</span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 max-md:flex-col">
        {/* Figure */}
        <div className="relative flex-[0_0_42%] border-r border-line bg-panel screen-grid max-md:h-[30vh] max-md:flex-none max-md:border-r-0 max-md:border-b max-[380px]:h-[24vh]">
          <div className="absolute top-2.5 left-3 font-term text-lg text-dim">
            {stage === 'writing' ? 'WRITING BRIEF…' : `ASSEMBLY ${Math.round(progress * 100)}%`}
          </div>
          <HeroScene
            className="absolute inset-x-0 top-9 bottom-9 block h-[calc(100%-72px)] w-full"
            progress={progress}
            hot={stage === 'writing'}
            label={`Initia, a 3D figure, ${Math.round(progress * 100)}% assembled`}
          />
          <div className="absolute bottom-2.5 left-3 max-w-[calc(100%-24px)] font-term text-base leading-tight text-dim max-md:hidden">
            {SMALL_PRINT}
          </div>
        </div>

        {/* Conversation */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div ref={log} role="log" aria-live="polite" className="min-h-0 flex-1 overflow-y-auto px-8 py-6 max-sm:px-4 max-sm:py-4">
            <div className="mx-auto flex max-w-[720px] flex-col gap-5">
              <p className="m-0 border border-dashed border-line px-3 py-2 font-term text-lg leading-tight text-dim md:hidden">
                {SMALL_PRINT}
              </p>
              <InitiaSays>{INTRO}</InitiaSays>

              {QUESTIONS.slice(0, step + (asking && step < QUESTIONS.length ? 1 : 0)).map((q, i) => (
                <div key={q.id} className="flex flex-col gap-3">
                  <InitiaSays>
                    <span className="text-dim">[{i + 1}/5]</span> {q.ask}
                    {'options' in q && <span className="text-dim"> ({q.options.join(' / ')})</span>}
                  </InitiaSays>
                  {answers[i] !== undefined && <FounderSays>{answers[i]}</FounderSays>}
                </div>
              ))}

              {followUp && (
                <div className="flex flex-col gap-3">
                  <InitiaSays>
                    <span className="text-dim">[+1]</span> {followUp}
                  </InitiaSays>
                  {answers[QUESTIONS.length] !== undefined && <FounderSays>{answers[QUESTIONS.length]}</FounderSays>}
                </div>
              )}

              {stage === 'writing' && (
                <InitiaSays>
                  Writing your brief<span className="cursor-blink">_</span>
                </InitiaSays>
              )}

              {stage === 'error' && (
                <div role="alert" className="flex flex-col gap-3 border border-accent bg-panel-hot p-4 text-accent-fg">
                  <p className="m-0 leading-[1.55]">{error}</p>
                  <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={retry} className={cx(ui.btnGhost, 'cursor-pointer bg-transparent')}>
                      &gt; try_again()
                    </button>
                    <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className={ui.btnAccent}>
                      Book a call instead ►
                    </a>
                  </div>
                </div>
              )}

              {stage === 'brief' && brief && (
                <>
                  <InitiaSays>Thank you. Here is your brief.</InitiaSays>
                  <BriefCard brief={brief} />
                  <Actions
                    send={send}
                    copied={copied}
                    onSend={() => setSend('form')}
                    onCopy={copyBrief}
                    onDownload={downloadBrief}
                    onStartOver={startOver}
                  />
                  {(send === 'form' || send === 'sending' || send === 'error') && (
                    <SendForm busy={send === 'sending'} error={send === 'error' ? sendError : ''} onSubmit={sendToLiz} />
                  )}
                  {send === 'sent' && (
                    <InitiaSays>
                      Sent. Lisbeth has your brief, and a copy is on its way to your inbox. She&apos;ll reply by email.
                    </InitiaSays>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Answer box */}
          {asking && (
            <form onSubmit={submit} className="border-t border-dashed border-line px-8 py-4 max-sm:px-4 max-sm:py-3">
              <div className="mx-auto flex max-w-[720px] flex-col gap-2.5">
                {question && 'options' in question && stage === 'asking' && (
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Quick answers">
                    {question.options.map((o) => (
                      <button
                        key={o}
                        type="button"
                        onClick={() => {
                          setDraft(o)
                          input.current?.focus()
                        }}
                        className="min-h-9 cursor-pointer border border-line bg-transparent px-3 font-term text-lg text-primary hover:border-primary pointer-coarse:min-h-11"
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                )}
                <label htmlFor="initia-answer" className="sr-only">
                  {stage === 'clarifying' ? followUp : question?.ask}
                </label>
                <div className="flex items-stretch gap-2.5">
                  <textarea
                    id="initia-answer"
                    ref={input}
                    rows={2}
                    maxLength={ANSWER_MAX}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
                    }}
                    placeholder={stage === 'asking' && question ? question.hint : 'Type your answer…'}
                    className="min-h-[52px] flex-1 resize-none border border-primary bg-panel px-3 py-2.5 font-code text-base text-strong placeholder:text-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-sm:text-base"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="cursor-pointer bg-primary px-5 font-code font-bold text-on-fill disabled:cursor-default disabled:opacity-40"
                  >
                    SEND ►
                  </button>
                </div>
                <div className="flex justify-between font-term text-base text-dim">
                  <span>Enter to send · Shift+Enter for a new line</span>
                  <span aria-hidden="true">
                    {draft.length}/{ANSWER_MAX}
                  </span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function InitiaSays({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span aria-hidden="true" className="font-term text-xl leading-[1.3] text-accent">
        ▸
      </span>
      <p className="m-0 font-code text-[15px] leading-[1.6] text-strong">
        <span className="sr-only">Initia: </span>
        {children}
      </p>
    </div>
  )
}

function FounderSays({ children }: { children: React.ReactNode }) {
  return (
    <p className="m-0 ml-8 self-end border border-line bg-panel px-3.5 py-2.5 text-[15px] leading-[1.55] whitespace-pre-wrap [overflow-wrap:anywhere] max-sm:ml-4">
      <span className="sr-only">You: </span>
      {children}
    </p>
  )
}

function BriefCard({ brief }: { brief: Brief }) {
  const field = 'flex flex-col gap-1.5'
  const label = 'font-term text-lg text-dim'
  const text = 'm-0 text-[15px] leading-[1.6]'
  const list = 'm-0 flex list-disc flex-col gap-1 pl-5 text-[15px] leading-[1.55]'
  return (
    <article aria-label="Your brief" className="flex flex-col gap-5 border border-primary bg-panel p-6 max-sm:p-4">
      <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-line pb-3">
        <h3 className="m-0 font-poster text-[34px] leading-none font-normal text-accent">YOUR BRIEF</h3>
        <span className="font-term text-lg text-dim">YOURS TO KEEP</span>
      </div>
      {brief.needs_more_info && (
        <p className="m-0 border border-dashed border-accent px-3 py-2 text-[15px] leading-[1.55] text-accent-fg">
          Initia still has open questions, so this brief is thin. A short call is probably the quickest way forward.
        </p>
      )}
      <div className={field}>
        <div className={label}>THE PROBLEM</div>
        <p className={text}>{brief.problem}</p>
      </div>
      <div className={field}>
        <div className={label}>THE IDEA</div>
        <p className={cx(text, 'font-code text-strong')}>{brief.idea}</p>
      </div>
      <div className={field}>
        <div className={label}>WHAT SUCCESS LOOKS LIKE</div>
        <p className={text}>{brief.success}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-5">
        <div className={field}>
          <div className={label}>SUGGESTED MVP SCOPE</div>
          <ul className={list}>{brief.mvp_scope.build_first.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
        {brief.mvp_scope.leave_out_for_now.length > 0 && (
          <div className={field}>
            <div className={label}>LEAVE OUT FOR NOW</div>
            <ul className={list}>{brief.mvp_scope.leave_out_for_now.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        )}
      </div>
      <div className={field}>
        <div className={label}>BIGGEST RISKS TO TEST FIRST</div>
        <ul className={list}>{brief.risks.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>
      <div className={field}>
        <div className={label}>WHERE YOU ARE</div>
        <p className={text}>{brief.stage_summary}</p>
      </div>
      <div className="flex flex-col gap-1.5 border border-accent bg-panel-hot p-4">
        <div className="font-term text-lg text-accent">HONEST NEXT STEP</div>
        <p className="m-0 font-code text-base font-bold text-strong">{NEXT_STEP_LABEL[brief.next_step.type]}</p>
        <p className={cx(text, 'text-accent-fg')}>{brief.next_step.why}</p>
      </div>
    </article>
  )
}

function Actions(props: {
  send: SendState
  copied: boolean
  onSend: () => void
  onCopy: () => void
  onDownload: () => void
  onStartOver: () => void
}) {
  const small =
    'inline-flex min-h-11 cursor-pointer items-center border border-line bg-transparent px-3.5 font-term text-xl text-primary hover:text-strong'
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {props.send !== 'sent' && (
          <button type="button" onClick={props.onSend} className={cx(ui.btnPrimary, 'cursor-pointer border-0')}>
            Send this to Lisbeth ►
          </button>
        )}
        <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className={ui.btnAccent}>
          Book a call
        </a>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={props.onCopy} className={small}>
          {props.copied ? 'copied ✓' : 'copy'}
        </button>
        <button type="button" onClick={props.onDownload} className={small}>
          download .md
        </button>
        <button type="button" onClick={props.onStartOver} className={small}>
          start over
        </button>
      </div>
    </div>
  )
}

function SendForm({
  busy,
  error,
  onSubmit,
}: {
  busy: boolean
  error: string
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
}) {
  const field = 'flex flex-col gap-1.5'
  const label = 'font-term text-lg text-dim'
  const box =
    'min-h-11 border border-line bg-panel px-3 font-body text-base text-strong focus-visible:border-primary'
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 border border-line p-5 max-sm:p-4" aria-label="Send your brief to Lisbeth">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
        <div className={field}>
          <label htmlFor="initia-name" className={label}>NAME</label>
          <input id="initia-name" name="name" required maxLength={100} autoComplete="name" className={box} />
        </div>
        <div className={field}>
          <label htmlFor="initia-email" className={label}>EMAIL</label>
          <input id="initia-email" name="email" type="email" required maxLength={200} autoComplete="email" className={box} />
        </div>
      </div>
      {/* Honeypot: hidden from people and screen readers, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="initia-website">Website</label>
        <input id="initia-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-[1.5]">
        <input name="consent" type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-[var(--site-primary)]" />
        <span>
          Send my answers and brief to Lisbeth Purrucker so she can reply. See the{' '}
          <Link href="/privacy" target="_blank" className="underline">
            privacy policy
          </Link>
          .
        </span>
      </label>
      {error && (
        <p role="alert" className="m-0 text-[15px] text-accent">
          {error}
        </p>
      )}
      <div>
        <button type="submit" disabled={busy} className={cx(ui.btnPrimary, 'cursor-pointer border-0 disabled:opacity-50')}>
          {busy ? 'Sending…' : 'Send ►'}
        </button>
      </div>
    </form>
  )
}
