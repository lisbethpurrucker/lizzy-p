/**
 * Door N unlocks at 07:00 on N December 2026 in Africa/Johannesburg.
 *
 * Johannesburg is UTC+2 all year (no daylight saving), so each unlock moment
 * is a fixed UTC instant. Comparing epoch milliseconds means the device's own
 * time zone never matters.
 */

export const TOTAL_DAYS = 24
const JHB_OFFSET_HOURS = 2
const UNLOCK_HOUR_JHB = 7
const DAY_MS = 24 * 60 * 60 * 1000

/** The instant door `day` unlocks. */
export function unlockAt(day: number): Date {
  return new Date(Date.UTC(2026, 11, day, UNLOCK_HOUR_JHB - JHB_OFFSET_HOURS, 0, 0))
}

export function isUnlocked(day: number, now: Date): boolean {
  return now.getTime() >= unlockAt(day).getTime()
}

/** Highest unlocked door, 0 before 1 December 07:00, 24 from 24 December 07:00 on. */
export function latestUnlocked(now: Date): number {
  let latest = 0
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    if (isUnlocked(d, now)) latest = d
  }
  return latest
}

/**
 * The door he is meant to open now: the most recently unlocked one, until the
 * next unlocks. Door 24 stays "today" for its 24 hours, then nothing glows.
 */
export function todayDoor(now: Date): number | null {
  const latest = latestUnlocked(now)
  if (latest === 0) return null
  if (latest === TOTAL_DAYS && now.getTime() >= unlockAt(TOTAL_DAYS).getTime() + DAY_MS) return null
  return latest
}

/**
 * Parses a Johannesburg wall-clock time such as "2026-12-09T07:30" (seconds
 * optional). Returns null if it is not in that form.
 */
export function parseJhbDateTime(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim())
  if (!m) return null
  const [, y, mo, d, h, mi, s] = m
  const date = new Date(
    Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h) - JHB_OFFSET_HOURS, Number(mi), Number(s ?? 0)),
  )
  return Number.isNaN(date.getTime()) ? null : date
}

/** e.g. "TUE 1 DEC", in Johannesburg. */
export function jhbDateLabel(now: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Johannesburg',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
    .format(now)
    .replace(',', '')
    .toUpperCase()
}
