import { describe, expect, it } from 'vitest'
import { DEFAULT_TOPIC, TOPICS } from '@/data/topics'
import { nextBirthday, toDay } from '@/lib/dates'
import { elementaryEntryYear, gradeOf, memoLine, pickTopic, sampleBirthday } from '@/lib/school'
import type { Memo } from '@/types'

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day)
const memo = (date: string, category: Memo['category'], text: string): Memo => ({
  id: date + text, grandchild_id: 'g', date, category, text, created_at: `${date}T00:00:00.000Z`,
})

describe('日付', () => {
  it('次の誕生日（2月29日生まれは、うるう年以外は2月28日）', () => {
    const bd = nextBirthday('2012-12-20', d(2026, 12, 12))
    expect(bd.age).toBe(14)
    expect(bd.daysLeft).toBe(8)
    expect(toDay(nextBirthday('2012-02-29', d(2027, 1, 1)).date)).toBe('2027-02-28')
  })
})

describe('学年', () => {
  it('小学校の入学年（早生まれの境目は4月1日）', () => {
    expect(elementaryEntryYear('2019-04-02')).toBe(2026)
    expect(elementaryEntryYear('2020-04-01')).toBe(2026)
    expect(elementaryEntryYear('2020-04-02')).toBe(2027)
  })
  it('4月に1つ上がる', () => {
    expect(gradeOf('2012-05-10', d(2026, 3, 31)).label).toBe('中学1年生')
    expect(gradeOf('2012-05-10', d(2026, 4, 1)).label).toBe('中学2年生')
    expect(gradeOf('2021-01-01', d(2026, 12, 12)).key).toBe('pre')
    expect(gradeOf('2008-06-01', d(2026, 12, 12)).key).toBe('h3')
    expect(gradeOf('2007-06-01', d(2026, 12, 12)).key).toBe('u1')
    expect(gradeOf('2000-06-01', d(2026, 12, 12)).key).toBe('adult')
  })
})

describe('話題の選び方', () => {
  it('受験生の1月は受験、中2の7月は大会、小3の8月は夏休み', () => {
    expect(pickTopic({ birthday: '2011-08-01' }, d(2027, 1, 20), []).topic.id).toBe('exam')
    expect(pickTopic({ birthday: '2012-09-01' }, d(2026, 7, 1), []).topic.id).toBe('tournament')
    expect(pickTopic({ birthday: '2017-09-01' }, d(2026, 8, 1), []).topic.id).toBe('summer-e')
  })
  it('誕生日が近いときは、誕生日の話題が一番', () => {
    const p = pickTopic({ birthday: '2011-02-10' }, d(2027, 1, 25), [])
    expect(p.topic.id).toBe('birthday')
    expect(p.topic.title).toBe('もうすぐ16歳のお誕生日です')
  })
  it('関係するメモがあると、その話題を優先し、メモを添える', () => {
    const memos = [memo('2026-09-01', 'event', '劇で主役をやる')]
    const p = pickTopic({ birthday: '2012-09-01' }, d(2026, 10, 1), memos) // 中2の10月
    expect(p.topic.id).toBe('festival')
    expect(memoLine(p.memo)).toBe('前に「劇で主役をやる」とメモされていましたね。')
  })
  it('半年より古いメモは使わない', () => {
    const memos = [memo('2025-01-01', 'club', 'サッカー')]
    expect(pickTopic({ birthday: '2012-09-01' }, d(2026, 7, 1), memos).memo).toBeNull()
  })
  it('ひとことのないメモは、種類で添える', () => {
    expect(memoLine(memo('2026-12-01', 'club', ''))).toBe('前に「部活・スポーツ」のことをメモされていましたね。')
  })
  it('どの学年・どの月でも話題が出て、贈り物は3種類が1つずつ', () => {
    for (let y = 2000; y <= 2022; y++)
      for (const md of ['06-15', '01-15'])
        for (let m = 1; m <= 12; m++) {
          const p = pickTopic({ birthday: `${y}-${md}` }, d(2026, m, 28), [])
          expect(p.topic.gifts.map((g) => g.type).sort()).toEqual(['cash', 'free', 'item'])
        }
  })
})

describe('データ', () => {
  it('id が重ならず、お金のかからない応援だけ値段がない', () => {
    const ids = new Set<string>()
    for (const t of [...TOPICS, DEFAULT_TOPIC]) {
      expect(ids.has(t.id)).toBe(false)
      ids.add(t.id)
      for (const g of t.gifts) expect(g.price === null).toBe(g.type === 'free')
    }
  })
})

describe('見本の孫', () => {
  it('どの日に開いても中2で、誕生日の話題にならない', () => {
    for (let m = 1; m <= 12; m++)
      for (const day of [1, 15, 28]) {
        const today = d(2026, m, day)
        const b = sampleBirthday(today)
        expect(gradeOf(b, today).key).toBe('j2')
        expect(pickTopic({ birthday: b }, today, []).topic.id).not.toBe('birthday')
      }
  })
})
