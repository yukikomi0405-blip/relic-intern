import { addYears, differenceInCalendarDays, format, isLeapYear, parse } from 'date-fns'
import { ja } from 'date-fns/locale'

/** 'YYYY-MM-DD' を、端末のローカル日付として読む */
export function parseDay(text: string): Date {
  return parse(text, 'yyyy-MM-dd', new Date())
}

/** Date を 'YYYY-MM-DD'（端末のローカル日付）にする */
export function toDay(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/** 表示用：12月20日（日） */
export function formatDay(date: Date): string {
  return format(date, 'M月d日（E）', { locale: ja })
}

export function daysBetween(from: Date, to: Date): number {
  return differenceInCalendarDays(to, from)
}

/** 次の誕生日（2月29日生まれは、うるう年以外は2月28日） */
export function nextBirthday(birthday: string, today: Date) {
  const b = parseDay(birthday)
  const inYear = (y: number) => {
    const m = b.getMonth()
    let d = b.getDate()
    if (m === 1 && d === 29 && !isLeapYear(new Date(y, 0, 1))) d = 28
    return new Date(y, m, d)
  }
  let date = inYear(today.getFullYear())
  if (daysBetween(today, date) < 0) date = inYear(addYears(today, 1).getFullYear())
  return { date, age: date.getFullYear() - b.getFullYear(), daysLeft: daysBetween(today, date) }
}
