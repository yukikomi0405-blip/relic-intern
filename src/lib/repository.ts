// 保存と読み込みは、すべてこのファイルを通す。
// 今は localStorage に保存している。Supabase に移すときは、このファイルだけを差し替える。
// （画面からは localStorage を直接さわらない）
import type { Activity, ActivityType, Grandchild, Memo, MemoCategory, OrderRequest } from '@/types'
import { uuid } from './utils'

const KEYS = {
  grandchildren: 'mago:grandchildren',
  memos: 'mago:memos',
  orders: 'mago:orders',
  activities: 'mago:activities',
  initialized: 'mago:initialized',
} as const

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch {
    return []
  }
}

function write<T>(key: string, rows: T[]): void {
  localStorage.setItem(key, JSON.stringify(rows))
}

const now = () => new Date().toISOString()

// ---- 孫 ----

export async function listGrandchildren(): Promise<Grandchild[]> {
  return read<Grandchild>(KEYS.grandchildren).sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export async function getGrandchild(id: string): Promise<Grandchild | null> {
  return read<Grandchild>(KEYS.grandchildren).find((g) => g.id === id) ?? null
}

export async function createGrandchild(input: { name: string; birthday: string; is_sample?: boolean }): Promise<Grandchild> {
  const row: Grandchild = {
    id: uuid(),
    user_id: null,
    name: input.name,
    birthday: input.birthday,
    is_sample: input.is_sample ?? false,
    created_at: now(),
  }
  write(KEYS.grandchildren, [...read<Grandchild>(KEYS.grandchildren), row])
  return row
}

export async function updateGrandchild(id: string, input: { name: string; birthday: string }): Promise<Grandchild> {
  const rows = read<Grandchild>(KEYS.grandchildren)
  const row = rows.find((g) => g.id === id)
  if (!row) throw new Error('登録が見つかりません')
  const updated = { ...row, ...input }
  write(KEYS.grandchildren, rows.map((g) => (g.id === id ? updated : g)))
  return updated
}

/** 孫を消す。その孫のメモ・申し込み・記録もいっしょに消す */
export async function deleteGrandchild(id: string): Promise<void> {
  write(KEYS.grandchildren, read<Grandchild>(KEYS.grandchildren).filter((g) => g.id !== id))
  write(KEYS.memos, read<Memo>(KEYS.memos).filter((m) => m.grandchild_id !== id))
  write(KEYS.orders, read<OrderRequest>(KEYS.orders).filter((o) => o.grandchild_id !== id))
  write(KEYS.activities, read<Activity>(KEYS.activities).filter((a) => a.grandchild_id !== id))
}

// ---- メモ ----

export async function listMemos(grandchildId: string): Promise<Memo[]> {
  return read<Memo>(KEYS.memos)
    .filter((m) => m.grandchild_id === grandchildId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export async function addMemo(input: { grandchild_id: string; date: string; category: MemoCategory; text: string }): Promise<Memo> {
  const row: Memo = { id: uuid(), ...input, created_at: now() }
  write(KEYS.memos, [...read<Memo>(KEYS.memos), row])
  return row
}

export async function deleteMemo(id: string): Promise<void> {
  write(KEYS.memos, read<Memo>(KEYS.memos).filter((m) => m.id !== id))
}

// ---- 手配のお申し込み ----

export async function createOrderRequest(input: Omit<OrderRequest, 'id' | 'status' | 'created_at'>): Promise<OrderRequest> {
  const row: OrderRequest = { id: uuid(), ...input, status: 'requested', created_at: now() }
  write(KEYS.orders, [...read<OrderRequest>(KEYS.orders), row])
  return row
}

// ---- 行動の記録（検証用） ----

export async function logActivity(grandchildId: string, type: ActivityType): Promise<Activity> {
  const row: Activity = { id: uuid(), grandchild_id: grandchildId, type, created_at: now() }
  write(KEYS.activities, [...read<Activity>(KEYS.activities), row])
  return row
}

export async function listActivities(): Promise<Activity[]> {
  return read<Activity>(KEYS.activities).sort((a, b) => b.created_at.localeCompare(a.created_at))
}

// ---- 初回だけ行う準備 ----

/** 初めて開いたかどうかを返し、開いた印をつける */
export async function markInitialized(): Promise<boolean> {
  const first = localStorage.getItem(KEYS.initialized) === null
  if (first) localStorage.setItem(KEYS.initialized, now())
  return first
}
