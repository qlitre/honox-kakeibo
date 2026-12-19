import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getAssetRegisterDate, getTodayDate, getYearMonth, toFirstOfMonth } from '@/utils/dateUtils'

describe('getTodayDate（日本時間の今日）', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it.each([
    ['2026-09-30T14:59:59Z', '2026-09-30'], // JST 23:59:59
    ['2026-09-30T15:00:00Z', '2026-10-01'], // JST 翌0:00 で日付が変わる
    ['2025-12-31T15:00:00Z', '2026-01-01'], // 年またぎ
    ['2024-02-28T15:00:00Z', '2024-02-29'], // うるう日
    ['2026-01-05T00:00:00Z', '2026-01-05'], // 1桁の月日は0埋め
  ])('UTC %s → %s', (now, expected) => {
    vi.setSystemTime(new Date(now))
    expect(getTodayDate()).toBe(expected)
  })
})

describe('getYearMonth', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('yyyy-mm-dd の年・月', () => {
    expect(getYearMonth('2026-08-31')).toEqual({ year: 2026, month: 8 })
  })

  it.each(['', 'abc', '2026-8-1', '2026/08/01'])('形式が不正（%j）なら日本時間の今月', (date) => {
    vi.setSystemTime(new Date('2026-09-30T16:00:00Z')) // JST 10/1 01:00
    expect(getYearMonth(date)).toEqual({ year: 2026, month: 10 })
  })

  it('省略すると日本時間の今月', () => {
    vi.setSystemTime(new Date('2025-12-31T15:00:00Z')) // JST 2026/1/1 00:00
    expect(getYearMonth()).toEqual({ year: 2026, month: 1 })
  })
})

describe('getAssetRegisterDate（資産の登録日は月初）', () => {
  it.each([
    ['2026-09-30', '2026-10-01'], // 月末 → 翌月1日
    ['2026-09-16', '2026-10-01'], // 16日以降は翌月
    ['2026-09-15', '2026-09-01'], // 15日までは当月
    ['2026-10-01', '2026-10-01'], // 翌月1日に入力 → 当月1日
    ['2026-12-31', '2027-01-01'], // 年またぎ
  ])('%s → %s', (date, expected) => {
    expect(getAssetRegisterDate(date)).toBe(expected)
  })

  it('省略すると日本時間の今日を基準にする', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-30T00:00:00Z')) // JST 9/30 9:00
    expect(getAssetRegisterDate()).toBe('2026-10-01')
    vi.useRealTimers()
  })
})

describe('toFirstOfMonth', () => {
  it('その月の1日にそろえる', () => {
    expect(toFirstOfMonth('2026-09-30')).toBe('2026-09-01')
    expect(toFirstOfMonth('2026-09-01')).toBe('2026-09-01')
  })
})
