import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Check, Gift, Phone, Trash2 } from 'lucide-react'
import { BackButton } from '@/components/BackButton'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { NotFound } from '@/components/NotFound'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/use-toast'
import { MEMO_CATEGORIES } from '@/data/topics'
import { useGrandchild } from '@/hooks/useGrandchild'
import { formatDay, parseDay, toDay } from '@/lib/dates'
import { addMemo, deleteMemo, logActivity } from '@/lib/repository'
import { categoryLabel } from '@/lib/school'
import { cn } from '@/lib/utils'
import type { ActivityType, Memo, MemoCategory } from '@/types'

/** 電話や贈り物の記録と、聞いた話のメモ */
export function Record() {
  const { id } = useParams()
  const { loading, child, memos, reload } = useGrandchild(id)
  const [done, setDone] = useState<ActivityType[]>([])
  const [category, setCategory] = useState<MemoCategory | null>(null)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState<Memo | null>(null)

  if (loading) return null
  if (!child) return <NotFound message="この登録は見つかりませんでした。" />

  async function record(type: 'contacted' | 'gift_sent') {
    if (!child) return
    await logActivity(child.id, type)
    setDone((d) => [...d, type])
    toast({ title: '記録しました', description: type === 'contacted' ? '孫と電話・LINEをした' : '贈り物を贈った' })
  }

  async function saveMemo() {
    if (!child) return
    if (!category) return setError('どんな話だったか、1つ選んでください。')
    await addMemo({ grandchild_id: child.id, date: toDay(new Date()), category, text: text.trim() })
    await logActivity(child.id, 'memo_added')
    toast({ title: 'メモを残しました', description: '次の提案に使います。' })
    setCategory(null)
    setText('')
    setError('')
    await reload()
  }

  async function confirmDelete() {
    if (!deleting) return
    await deleteMemo(deleting.id)
    setDeleting(null)
    await reload()
  }

  const placeholder = MEMO_CATEGORIES.find((c) => c.value === category)?.example ?? '例：バスケ部に入った'

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">{child.name}との記録</h1>

      <Card>
        <CardHeader>
          <CardTitle>したことを押してください</CardTitle>
          <p className="text-sm text-muted">アプリの外で電話したり、お店で買ったりしたときも押してください。</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <RecordButton icon={<Phone aria-hidden />} label="孫と電話・LINEをした" done={done.includes('contacted')} onClick={() => record('contacted')} />
          <RecordButton icon={<Gift aria-hidden />} label="贈り物を贈った" done={done.includes('gift_sent')} onClick={() => record('gift_sent')} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>聞いた話のメモ</CardTitle>
          <p className="text-sm text-muted">メモしておくと、次の提案に使えます。</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="font-bold">1. どんな話でしたか？</p>
          <div className="grid grid-cols-2 gap-2">
            {MEMO_CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-pressed={category === c.value}
                onClick={() => {
                  setCategory(c.value)
                  setError('')
                }}
                className={cn(
                  'min-h-12 rounded-xl border-2 px-3 py-2 text-left font-bold leading-snug',
                  category === c.value ? 'border-shu bg-shu-soft' : 'border-line-border bg-paper',
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          <label htmlFor="memo-text" className="mt-2 font-bold">
            2. ひとことで（書かなくても大丈夫です）
          </label>
          <Input id="memo-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} autoComplete="off" />
          <p className="min-h-[1.8em] font-bold text-danger" role="alert">
            {error}
          </p>
          <Button onClick={saveMemo} className="w-full">
            メモを残す
          </Button>
        </CardContent>
      </Card>

      {memos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">これまでのメモ</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col">
              {memos.slice(0, 5).map((m) => (
                <li key={m.id} className="flex items-center gap-3 border-b border-line-border py-2 last:border-b-0">
                  <div className="flex-1">
                    <p className="text-sm text-muted">{formatDay(parseDay(m.date))}</p>
                    <p>
                      {categoryLabel(m.category)}
                      {m.text && `：${m.text}`}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setDeleting(m)} aria-label="このメモを消す">
                    <Trash2 aria-hidden />
                    消す
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <BackButton />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="このメモを消しますか？"
        description={deleting ? `${categoryLabel(deleting.category)}${deleting.text ? `：${deleting.text}` : ''}` : ''}
        confirmLabel="消す"
        onConfirm={confirmDelete}
      />
    </div>
  )
}

function RecordButton({ icon, label, done, onClick }: { icon: ReactNode; label: string; done: boolean; onClick: () => void }) {
  return (
    <div className="flex flex-col gap-1">
      <Button variant={done ? 'secondary' : 'default'} size="lg" className="w-full" onClick={onClick}>
        {icon}
        {label}
      </Button>
      {done && (
        <p className="flex items-center gap-1 text-sm font-bold text-wakaba">
          <Check className="size-5" aria-hidden />
          記録しました
        </p>
      )}
    </div>
  )
}
