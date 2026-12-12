import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Gift, NotebookPen, Plus, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { toast } from '@/components/ui/use-toast'
import { formatDay } from '@/lib/dates'
import { listGrandchildren, listMemos } from '@/lib/repository'
import { ensureSample, removeSamples } from '@/lib/sample'
import { memoLine, pickTopic, type Picked } from '@/lib/school'
import type { Grandchild } from '@/types'

type Row = { child: Grandchild; picked: Picked }

export function Home() {
  const [rows, setRows] = useState<Row[] | null>(null)

  const load = useCallback(async () => {
    await ensureSample()
    const today = new Date()
    const children = await listGrandchildren()
    const list: Row[] = []
    for (const child of children) list.push({ child, picked: pickTopic(child, today, await listMemos(child.id)) })
    setRows(list)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function handleRemoveSamples() {
    await removeSamples()
    toast({ title: '見本を消しました', description: 'お孫さんを登録してみましょう。' })
    await load()
  }

  if (rows === null) return null

  if (rows.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <Card className="overflow-hidden">
          <div className="bg-shu-soft px-5 py-6 text-center">
            <Sparkles className="mx-auto mb-2 size-10 text-shu" aria-hidden />
            <h1 className="text-2xl font-bold leading-snug">
              お孫さんと話すきっかけを、
              <br />
              お届けします
            </h1>
          </div>
          <CardContent className="pt-5">
            <p>お孫さんの学年と季節に合わせて、ちょっとした応援の贈り物をご提案します。</p>
            <p className="mt-2">登録するのは、呼び名と誕生日だけです。</p>
          </CardContent>
          <CardFooter>
            <Button asChild size="lg" className="w-full">
              <Link to="/add">
                <Plus aria-hidden />
                孫を登録する
              </Link>
            </Button>
          </CardFooter>
        </Card>
        <Privacy />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">今日は {formatDay(new Date())}</p>

      {rows.map(({ child, picked }) => (
        <Card key={child.id} className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between gap-3">
            <h2 className="min-w-0 flex-1 text-xl font-bold">
              {child.name}
              <span className="ml-1 inline-block whitespace-nowrap text-base font-normal text-muted">（{picked.grade.short}）</span>
            </h2>
            <Button asChild variant="secondary" size="sm" className="shrink-0 whitespace-nowrap">
              <Link to={`/grandchild/${child.id}/edit`}>変更</Link>
            </Button>
          </CardHeader>

          <CardContent>
            <div className="rounded-xl border-2 border-dashed border-kin bg-shu-soft px-4 py-3">
              <p className="text-sm font-bold text-shu-dark">お祝いの準備</p>
              <p className="text-xl font-bold leading-snug text-shu-dark">{picked.topic.title}</p>
            </div>
            {memoLine(picked.memo) && <p className="mt-3">{memoLine(picked.memo)}</p>}
          </CardContent>

          <CardFooter>
            <Button asChild size="lg" className="w-full flex-col gap-1">
              <Link to={`/grandchild/${child.id}/gifts`}>
                <Gift aria-hidden />
                <span>
                  <span className="inline-block">応援の贈り物を</span>
                  <span className="inline-block">見る</span>
                </span>
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full flex-col gap-1">
              <Link to={`/grandchild/${child.id}/record`}>
                <NotebookPen aria-hidden />
                <span>
                  <span className="inline-block">電話や贈り物を</span>
                  <span className="inline-block">記録する</span>
                </span>
              </Link>
            </Button>
          </CardFooter>

          {child.is_sample && (
            <div className="border-t-2 border-line-border bg-washi px-5 py-4">
              <p className="mb-3 text-sm">これは見本です。ボタンを押して、どんな提案が出るか試してみてください。</p>
              <Button variant="secondary" size="sm" className="w-full" onClick={handleRemoveSamples}>
                見本を消す
              </Button>
            </div>
          )}
        </Card>
      ))}

      <Button asChild variant="secondary" className="w-full">
        <Link to="/add">
          <Plus aria-hidden />
          孫を追加する
        </Link>
      </Button>
      <Privacy />
    </div>
  )
}

function Privacy() {
  return <p className="text-center text-sm text-muted">登録した内容は、このスマホの中だけに保存されます。</p>
}
