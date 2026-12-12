// 検証の集計。当たりの条件：アプリを見たあとに「孫へ連絡する」か「贈り物を贈る」を1回以上
import type { Activity, ActivityType } from '@/types'

export type Summary = {
  counts: Record<ActivityType, number>
  contact: number // 孫へ連絡（LINE で送るボタン＋電話・LINE をした記録）
  gift: number // 贈り物（手配の申し込み＋贈った記録）
  hit: boolean
}

/** excludeIds：数えない孫（見本など） */
export function summarize(activities: Activity[], excludeIds: string[] = []): Summary {
  const counts: Record<ActivityType, number> = {
    gifts_viewed: 0,
    line_shared: 0,
    order_requested: 0,
    contacted: 0,
    gift_sent: 0,
    memo_added: 0,
  }
  for (const a of activities) if (!excludeIds.includes(a.grandchild_id)) counts[a.type]++
  const contact = counts.line_shared + counts.contacted
  const gift = counts.order_requested + counts.gift_sent
  return { counts, contact, gift, hit: contact + gift >= 1 }
}
