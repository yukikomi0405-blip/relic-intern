import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Banknote, Gift as GiftIcon, HeartHandshake, MessageCircle, NotebookPen, Truck } from 'lucide-react'
import { BackButton } from '@/components/BackButton'
import { ChildContext } from '@/components/ChildContext'
import { NotFound } from '@/components/NotFound'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useGrandchild } from '@/hooks/useGrandchild'
import { lineShareUrl } from '@/lib/line'
import { logActivity } from '@/lib/repository'
import { cn } from '@/lib/utils'
import type { GiftType } from '@/types'

const TYPE_INFO: Record<GiftType, { label: string; icon: typeof GiftIcon; badge: string }> = {
  item: { label: '贈り物', icon: GiftIcon, badge: 'bg-shu text-white' },
  cash: { label: 'お金＋ひとこと', icon: Banknote, badge: 'border-2 border-shu text-shu-dark bg-paper' },
  free: { label: 'お金のかからない応援', icon: HeartHandshake, badge: 'border-2 border-wakaba text-wakaba bg-paper' },
}

export function Gifts() {
  const { id } = useParams()
  const { loading, child, picked } = useGrandchild(id)
  const logged = useRef(false)

  // この画面を開いたことを記録する（1回だけ）
  useEffect(() => {
    if (!child || logged.current) return
    logged.current = true
    void logActivity(child.id, 'gifts_viewed')
  }, [child])

  if (loading) return null
  if (!child || !picked) return <NotFound message="この登録は見つかりませんでした。" />

  return (
    <div className="flex flex-col gap-5">
      <div>
        <ChildContext child={child} picked={picked} />
        <h1 className="text-2xl font-bold">応援の贈り物</h1>
        <p className="text-muted">気に入ったものを、1つ選んでみてください。</p>
      </div>

      <ol className="flex flex-col gap-5">
        {picked.topic.gifts.map((g, i) => {
          const info = TYPE_INFO[g.type]
          const Icon = info.icon
          return (
            <li key={g.name} className="rise-in" style={{ animationDelay: `${i * 0.12}s` }}>
              <Card className="overflow-hidden">
                <div className="mizuhiki h-2" aria-hidden />
                <div className="flex flex-col gap-3 p-5">
                  <p className={cn('inline-flex w-fit items-center gap-1 rounded-lg px-3 py-0.5 text-sm font-bold', info.badge)}>
                    <Icon className="size-5" aria-hidden />
                    {info.label}
                  </p>
                  <h2 className="text-xl font-bold leading-snug">{g.name}</h2>
                  <p className="text-lg">
                    <span className="mr-2 text-sm text-muted">目安</span>
                    <span className="font-bold">{g.price ?? 'お金はかかりません'}</span>
                  </p>
                  <div className="rounded-xl border-2 border-kin bg-shu-soft px-4 py-3">
                    <p className="text-sm font-bold text-shu-dark">添えるひとこと</p>
                    <p className="text-lg leading-relaxed">「{g.message}」</p>
                  </div>
                  <Button asChild variant="line" className="w-full">
                    <a href={lineShareUrl(g.message)} target="_blank" rel="noopener" onClick={() => void logActivity(child.id, 'line_shared')}>
                      <MessageCircle aria-hidden />
                      <span>
                        <span className="inline-block">ひとことを</span>
                        <span className="inline-block">LINEで送る</span>
                      </span>
                    </a>
                  </Button>
                  {g.type === 'item' && (
                    <Button asChild className="w-full">
                      <Link to={`/grandchild/${child.id}/order?gift=${i}`}>
                        <Truck aria-hidden />
                        手配をたのむ
                      </Link>
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          )
        })}
      </ol>

      {picked.topic.note && <p className="text-sm text-muted">※{picked.topic.note}</p>}

      <Card className="bg-washi">
        <div className="flex flex-col gap-3 p-5">
          <p>贈ったり、電話したりしたら、記録しておきましょう。</p>
          <Button asChild variant="secondary" className="w-full">
            <Link to={`/grandchild/${child.id}/record`}>
              <NotebookPen aria-hidden />
              <span>
                <span className="inline-block">電話や贈り物を</span>
                <span className="inline-block">記録する</span>
              </span>
            </Link>
          </Button>
        </div>
      </Card>

      <BackButton />
    </div>
  )
}
