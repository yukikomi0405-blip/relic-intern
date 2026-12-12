import { beforeEach, describe, expect, it } from 'vitest'
import * as repo from '@/lib/repository'
import { ensureSample, removeSamples, SAMPLE_NAME } from '@/lib/sample'
import { summarize } from '@/lib/verification'

beforeEach(() => localStorage.clear())

describe('repository', () => {
  it('孫の登録・変更・削除', async () => {
    const a = await repo.createGrandchild({ name: 'はる', birthday: '2012-09-01' })
    expect(a.user_id).toBeNull()
    expect((await repo.listGrandchildren()).map((g) => g.name)).toEqual(['はる'])
    await repo.updateGrandchild(a.id, { name: 'はるちゃん', birthday: '2012-09-02' })
    expect((await repo.getGrandchild(a.id))?.name).toBe('はるちゃん')
    await repo.addMemo({ grandchild_id: a.id, date: '2026-12-12', category: 'club', text: 'バスケ部' })
    await repo.logActivity(a.id, 'contacted')
    await repo.deleteGrandchild(a.id)
    expect(await repo.listGrandchildren()).toEqual([])
    expect(await repo.listMemos(a.id)).toEqual([])
    expect(await repo.listActivities()).toEqual([])
  })

  it('リロードしても消えない（localStorage に残る）', async () => {
    await repo.createGrandchild({ name: 'そう', birthday: '2017-12-25' })
    expect(localStorage.getItem('mago:grandchildren')).toContain('そう')
  })

  it('メモは新しい順', async () => {
    await repo.addMemo({ grandchild_id: 'g', date: '2026-12-01', category: 'club', text: '古い' })
    await new Promise((r) => setTimeout(r, 5))
    await repo.addMemo({ grandchild_id: 'g', date: '2026-12-10', category: 'club', text: '新しい' })
    expect((await repo.listMemos('g')).map((m) => m.text)).toEqual(['新しい', '古い'])
  })
})

describe('見本', () => {
  it('初回だけ見本を入れ、消せる', async () => {
    await ensureSample(new Date(2026, 11, 12))
    await ensureSample(new Date(2026, 11, 12))
    const list = await repo.listGrandchildren()
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({ name: SAMPLE_NAME, is_sample: true })
    await removeSamples()
    expect(await repo.listGrandchildren()).toEqual([])
    await ensureSample()
    expect(await repo.listGrandchildren()).toEqual([]) // 消したあとは、もう入れない
  })
})

describe('検証の集計', () => {
  it('連絡か贈り物が1回以上で当たり。見本は数えない', async () => {
    const real = await repo.createGrandchild({ name: 'はる', birthday: '2012-09-01' })
    await repo.logActivity('sample', 'line_shared')
    await repo.logActivity(real.id, 'gifts_viewed')
    expect(summarize(await repo.listActivities(), ['sample']).hit).toBe(false)
    await repo.logActivity(real.id, 'gift_sent')
    const s = summarize(await repo.listActivities(), ['sample'])
    expect(s).toMatchObject({ contact: 0, gift: 1, hit: true })
  })
})
