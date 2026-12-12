import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { PartyPopper } from 'lucide-react'
import { BackButton } from '@/components/BackButton'
import { NotFound } from '@/components/NotFound'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useGrandchild } from '@/hooks/useGrandchild'
import { createOrderRequest, logActivity } from '@/lib/repository'

/** 手配のお申し込み（試作。実際の注文はしない） */
export function Order() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { loading, child, picked } = useGrandchild(id)
  const [done, setDone] = useState(false)
  const [sending, setSending] = useState(false)

  if (loading) return null
  const gift = picked?.topic.gifts[Number(params.get('gift'))]
  if (!child || !picked || !gift || gift.type !== 'item') return <NotFound message="この贈り物は見つかりませんでした。" />

  async function submit() {
    if (!child || !picked || !gift || sending) return
    setSending(true)
    await createOrderRequest({ grandchild_id: child.id, topic_id: picked.topic.id, gift_name: gift.name, message: gift.message })
    await logActivity(child.id, 'order_requested')
    setDone(true)
  }

  if (done) {
    return (
      <div className="flex flex-col gap-5">
        <Card className="overflow-hidden text-center">
          <div className="mizuhiki h-2" aria-hidden />
          <CardContent className="flex flex-col items-center gap-3 pt-6">
            <PartyPopper className="size-12 text-shu" aria-hidden />
            <h1 className="text-2xl font-bold">お申し込みを受けつけました</h1>
            <p>
              「{gift.name}」を、{child.name}にお届けする準備をします。
            </p>
            <p className="text-sm font-bold text-danger">試作版のため、実際の注文はされていません。</p>
          </CardContent>
        </Card>
        <p>届いたころに、電話で感想を聞いてみてください。</p>
        <Button asChild size="lg" className="w-full">
          <Link to="/">ホームへ</Link>
        </Button>
      </div>
    )
  }

  const rows: [string, string][] = [
    ['贈る相手', `${child.name}（${picked.grade.label}）`],
    ['贈り物', gift.name],
    ['目安', gift.price ?? ''],
    ['添えるカード', `「${gift.message}」`],
    ['手配の料金', '検討中'],
  ]

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader>
          <CardTitle>手配のお申し込み</CardTitle>
          <p>買い物・包装・発送を、こちらで代わりに行います。</p>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-4 sm:grid-cols-[max-content_1fr]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-sm font-bold text-muted">{k}</dt>
                <dd className="mb-3 text-lg font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-xl border-2 border-danger px-4 py-2 font-bold text-danger">これは試作版です。申し込んでも、実際の注文はされません。</p>
        </CardContent>
      </Card>
      <Button size="lg" className="w-full" onClick={submit} disabled={sending}>
        申し込む
      </Button>
      <BackButton to={`/grandchild/${child.id}/gifts`} />
    </div>
  )
}
