import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '@/components/BackButton'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { NotFound } from '@/components/NotFound'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/use-toast'
import { toDay } from '@/lib/dates'
import { createGrandchild, deleteGrandchild, getGrandchild, updateGrandchild } from '@/lib/repository'
import { gradeOf } from '@/lib/school'

const selectClass = 'min-h-12 flex-1 basis-24 rounded-xl border-2 border-muted bg-paper px-3 text-base'

/** /add と /grandchild/:id/edit の両方で使う */
export function GrandchildForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const today = useMemo(() => new Date(), [])

  const [loaded, setLoaded] = useState(isNew)
  const [missing, setMissing] = useState(false)
  const [name, setName] = useState('')
  const [year, setYear] = useState(today.getFullYear() - 12)
  const [month, setMonth] = useState(4)
  const [day, setDay] = useState(1)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    void getGrandchild(id).then((g) => {
      if (!g) {
        setMissing(true)
      } else {
        setName(g.name)
        const [y, m, d] = g.birthday.split('-').map(Number)
        setYear(y)
        setMonth(m)
        setDay(d)
      }
      setLoaded(true)
    })
  }, [id])

  // ない日付（2月31日など）なら null
  const date = useMemo(() => {
    const d = new Date(year, month - 1, day)
    return d.getMonth() === month - 1 ? d : null
  }, [year, month, day])
  const grade = date && date <= today ? gradeOf(toDay(date), today) : null

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setError('呼び名を入れてください。')
    if (!date) return setError(`${month}月${day}日はありません。日にちを確かめてください。`)
    if (date > today) return setError('未来の日にちになっています。')
    const input = { name: name.trim(), birthday: toDay(date) }
    if (id) {
      await updateGrandchild(id, input)
      toast({ title: `${input.name}の登録を変えました` })
    } else {
      await createGrandchild(input)
      toast({ title: `${input.name}を登録しました`, description: 'さっそく応援の贈り物を見てみましょう。' })
    }
    navigate('/')
  }

  async function remove() {
    if (!id) return
    await deleteGrandchild(id)
    setConfirmOpen(false)
    toast({ title: `${name}の登録を消しました` })
    navigate('/')
  }

  if (!loaded) return null
  if (missing) return <NotFound message="この登録は見つかりませんでした。" />

  const years = Array.from({ length: 26 }, (_, i) => today.getFullYear() - i)

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <Card>
        <CardHeader>
          <CardTitle>{isNew ? 'お孫さんを登録する' : `${name}の登録を変える`}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <label htmlFor="name" className="font-bold">
            呼び名
          </label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="例：はるちゃん" autoComplete="off" />

          <p className="mt-4 font-bold" id="birthday-label">
            誕生日
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="birthday-label">
            <select aria-label="生まれた年" className={selectClass} value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}年
                </option>
              ))}
            </select>
            <select aria-label="生まれた月" className={selectClass} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m}月
                </option>
              ))}
            </select>
            <select aria-label="生まれた日" className={selectClass} value={day} onChange={(e) => setDay(Number(e.target.value))}>
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {d}日
                </option>
              ))}
            </select>
          </div>
          <p className="min-h-[1.8em] font-bold text-shu-dark" aria-live="polite">
            {grade ? `→ 今は「${grade.label}」です` : ''}
          </p>
          <p className="min-h-[1.8em] font-bold text-danger" role="alert">
            {error}
          </p>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full">
        保存する
      </Button>
      <BackButton />

      {!isNew && (
        <>
          <Button type="button" variant="danger" className="w-full" onClick={() => setConfirmOpen(true)}>
            この登録を消す
          </Button>
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title={`${name}の登録を消しますか？`}
            description="メモや記録も、いっしょに消えます。"
            confirmLabel="消す"
            onConfirm={remove}
          />
        </>
      )}
    </form>
  )
}
