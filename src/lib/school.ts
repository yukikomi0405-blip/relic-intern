// 学年の計算と、今の話題の選び方
import { birthdayTopic, DEFAULT_TOPIC, MEMO_CATEGORIES, TOPICS } from '@/data/topics'
import type { Grade, Grandchild, Memo, MemoCategory, Topic } from '@/types'
import { daysBetween, nextBirthday, parseDay } from './dates'

/**
 * 小学校に入学する年。
 * 4月2日〜12月31日生まれは「生まれ年 + 7」、1月1日〜4月1日生まれ（早生まれ）は「生まれ年 + 6」
 */
export function elementaryEntryYear(birthday: string): number {
  const b = parseDay(birthday)
  const m = b.getMonth() + 1
  const early = m < 4 || (m === 4 && b.getDate() === 1)
  return b.getFullYear() + (early ? 6 : 7)
}

/** 学年度（4月はじまり） */
export function schoolYearOf(date: Date): number {
  return date.getMonth() + 1 >= 4 ? date.getFullYear() : date.getFullYear() - 1
}

export function gradeOf(birthday: string, today: Date): Grade {
  const n = schoolYearOf(today) - elementaryEntryYear(birthday) + 1 // 小1 = 1
  if (n <= 0) return { key: 'pre', stage: 'pre', label: '小学校入学前', short: '入学前' }
  if (n <= 6) return { key: `e${n}`, stage: 'e', label: `小学${n}年生`, short: `小${n}` }
  if (n <= 9) return { key: `j${n - 6}`, stage: 'j', label: `中学${n - 6}年生`, short: `中${n - 6}` }
  if (n <= 12) return { key: `h${n - 9}`, stage: 'h', label: `高校${n - 9}年生`, short: `高${n - 9}` }
  if (n <= 16) return { key: `u${n - 12}`, stage: 'u', label: `大学${n - 12}年生ごろ`, short: `大${n - 12}ごろ` }
  return { key: 'adult', stage: 'adult', label: '社会人ごろ', short: '社会人ごろ' }
}

export function categoryLabel(value: MemoCategory): string {
  return MEMO_CATEGORIES.find((c) => c.value === value)?.label ?? ''
}

/** 一番新しいメモ（category を指定すれば、その種類だけ） */
export function latestMemo(memos: Memo[], category?: MemoCategory): Memo | null {
  const list = memos.filter((m) => !category || m.category === category)
  list.sort((a, b) => (a.date === b.date ? b.created_at.localeCompare(a.created_at) : b.date.localeCompare(a.date)))
  return list[0] ?? null
}

function matchesGrade(topic: Topic, grade: Grade): boolean {
  return topic.grades.includes(grade.key) || topic.grades.includes(grade.stage)
}

export const BIRTHDAY_DAYS = 21 // 誕生日のこの日数前から、誕生日の話題を出す
export const MEMO_DAYS = 180 // これより古いメモは使わない

export type Picked = { topic: Topic; grade: Grade; memo: Memo | null }

/** 今の話題を1つ選ぶ */
export function pickTopic(child: Pick<Grandchild, 'birthday'>, today: Date, memos: Memo[]): Picked {
  const grade = gradeOf(child.birthday, today)
  const bd = nextBirthday(child.birthday, today)
  const month = today.getMonth() + 1
  const recent = memos.filter((m) => daysBetween(parseDay(m.date), today) <= MEMO_DAYS)

  let topic: Topic
  if (bd.daysLeft <= BIRTHDAY_DAYS) {
    topic = birthdayTopic(bd.age, grade)
  } else {
    let best: Topic | null = null
    let bestScore = -1
    for (const t of TOPICS) {
      if (!t.months.includes(month) || !matchesGrade(t, grade)) continue
      const score = t.priority + (t.memoCategory && latestMemo(recent, t.memoCategory) ? 2 : 0)
      if (score > bestScore) {
        best = t
        bestScore = score
      }
    }
    topic = best ?? DEFAULT_TOPIC
  }

  const memo = (topic.memoCategory && latestMemo(recent, topic.memoCategory)) || latestMemo(recent)
  return { topic, grade, memo }
}

/** ホームに出す「前に〜とメモされていましたね」 */
export function memoLine(memo: Memo | null): string | null {
  if (!memo) return null
  return memo.text
    ? `前に「${memo.text}」とメモされていましたね。`
    : `前に「${categoryLabel(memo.category)}」のことをメモされていましたね。`
}

/** 見本の孫の誕生日：開いた日に中2になり、誕生日の話題が出にくい日にする */
export function sampleBirthday(today: Date): string {
  const entry = schoolYearOf(today) - 7 // 中2 = 小1から8年目
  const month = ((today.getMonth() + 6) % 12) + 1 // 今日から半年ずれた月
  const early = month <= 3
  const year = early ? entry - 6 : entry - 7
  return `${year}-${String(month).padStart(2, '0')}-15`
}
