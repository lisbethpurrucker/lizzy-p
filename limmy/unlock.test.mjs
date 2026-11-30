// Run with: npm run test:limmy   (Node 23.6+ strips the TypeScript types itself)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isUnlocked, latestUnlocked, todayDoor, parseJhbDateTime, unlockAt } from './unlock.ts'

// All times below are Johannesburg wall-clock times (UTC+2).
const jhb = (s) => new Date(`${s}:00+02:00`)

test('30 Nov 23:59: everything locked', () => {
  const now = jhb('2026-11-30T23:59')
  assert.equal(latestUnlocked(now), 0)
  assert.equal(isUnlocked(1, now), false)
  assert.equal(todayDoor(now), null)
})

test('1 Dec 06:59: door 1 still locked', () => {
  const now = jhb('2026-12-01T06:59')
  assert.equal(isUnlocked(1, now), false)
  assert.equal(latestUnlocked(now), 0)
})

test('1 Dec 07:00: door 1 opens, door 2 does not', () => {
  const now = jhb('2026-12-01T07:00')
  assert.equal(isUnlocked(1, now), true)
  assert.equal(isUnlocked(2, now), false)
  assert.equal(todayDoor(now), 1)
})

test('9 Dec 12:00: doors 1 to 9 open, today is 9', () => {
  const now = jhb('2026-12-09T12:00')
  assert.equal(latestUnlocked(now), 9)
  assert.equal(isUnlocked(10, now), false)
  assert.equal(todayDoor(now), 9)
})

test('24 Dec 07:00: all 24 open, today is 24', () => {
  const now = jhb('2026-12-24T07:00')
  assert.equal(latestUnlocked(now), 24)
  assert.equal(todayDoor(now), 24)
})

test('2 Jan 2027: everything stays open, nothing is "today"', () => {
  const now = jhb('2027-01-02T09:00')
  assert.equal(latestUnlocked(now), 24)
  assert.equal(todayDoor(now), null)
})

test('device in Sydney: 07:00 Sydney on 1 Dec is 22:00 on 30 Nov in Johannesburg, so locked', () => {
  const original = process.env.TZ
  process.env.TZ = 'Australia/Sydney'
  try {
    const sydneyMorning = new Date(2026, 11, 1, 7, 0) // local constructor: uses device zone
    assert.equal(sydneyMorning.getTimezoneOffset(), -660) // sanity: device really is AEDT
    assert.equal(isUnlocked(1, sydneyMorning), false)
    const sydneyAfternoon = new Date(2026, 11, 1, 16, 0) // = 07:00 Johannesburg
    assert.equal(isUnlocked(1, sydneyAfternoon), true)
  } finally {
    process.env.TZ = original
  }
})

test('parseJhbDateTime reads preview dates as Johannesburg time', () => {
  assert.equal(parseJhbDateTime('2026-12-09T07:30')?.toISOString(), '2026-12-09T05:30:00.000Z')
  assert.equal(parseJhbDateTime('2026-12-01T07:00')?.getTime(), unlockAt(1).getTime())
  assert.equal(parseJhbDateTime('tomorrow'), null)
})
