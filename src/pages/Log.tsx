import { useEffect, useState } from 'react'
import { BackButton } from '@/components/BackButton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { listActivities, listGrandchildren } from '@/lib/repository'
import { summarize, type Summary } from '@/lib/verification'
import type { Activity, Grandchild } from '@/types'

/** 検証用のページ（ナビには出さない）。祖父母にこの画面を見せてもらって確かめる */
export function Log() {
  const [data, setData] = useState<{ activities: Activity[]; children: Grandchild[] } | null>(null)

  useEffect(() => {
    void Promise.all([listActivities(), listGrandchildren()]).then(([activities, children]) => setData({ activities, children }))
  }, [])

  if (!data) return null
  const sampleIds = data.children.filter((c) => c.is_sample).map((c) => c.id)
  const s: Summary = summarize(data.activities, sampleIds)
  const first = data.activities.filter((a) => !sampleIds.includes(a.grandchild_id)).at(-1)?.created_at

  const rows: [string, number][] = [
    ['応援の贈り物を見た', s.counts.gifts_viewed],
    ['ひとことを LINE で送るボタン', s.counts.line_shared],
    ['孫と電話・LINE をした（記録）', s.counts.contacted],
    ['手配の申し込み', s.counts.order_requested],
    ['贈り物を贈った（記録）', s.counts.gift_sent],
    ['メモ', s.counts.memo_added],
  ]

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">検証用の記録</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">当たりの条件</CardTitle>
          <p className="text-sm">アプリを見たあとに「孫へ連絡する」か「贈り物を贈る」を1回以上</p>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-shu">{s.hit ? '当たり' : 'まだ'}</p>
          <p className="mt-2">孫へ連絡：{s.contact}回　／　贈り物：{s.gift}回</p>
          {first && <p className="mt-1 text-sm text-muted">最初の記録：{new Date(first).toLocaleString('ja-JP')}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">内わけ</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line-border py-2 last:border-b-0">
                <dt>{k}</dt>
                <dd className="font-bold">{v}回</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted">登録している孫：{data.children.length - sampleIds.length}人（見本の記録は数えていません）</p>
        </CardContent>
      </Card>

      <BackButton />
    </div>
  )
}
