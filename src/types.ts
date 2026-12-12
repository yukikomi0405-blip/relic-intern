// データの型（後で Supabase のテーブルに移す前提）

/** 孫 */
export type Grandchild = {
  id: string // uuid
  user_id: string | null
  name: string
  birthday: string // 'YYYY-MM-DD'
  is_sample: boolean // 見本の孫かどうか
  created_at: string // ISO 文字列
}

export type MemoCategory = 'club' | 'lesson' | 'study' | 'likes' | 'event' | 'friends' | 'other'

/** 聞いた話のメモ */
export type Memo = {
  id: string
  grandchild_id: string
  date: string // 'YYYY-MM-DD'（端末のローカル日付）
  category: MemoCategory
  text: string // 空文字でもよい
  created_at: string
}

/** 手配のお申し込み（試作。実際の注文はしない） */
export type OrderRequest = {
  id: string
  grandchild_id: string
  topic_id: string
  gift_name: string
  message: string
  status: 'requested'
  created_at: string
}

export type ActivityType =
  | 'gifts_viewed' // 応援の贈り物を見た
  | 'line_shared' // ひとことを LINE で送るボタンを押した
  | 'order_requested' // 手配を申し込んだ
  | 'contacted' // 孫と電話・LINE をした（自分で記録）
  | 'gift_sent' // 贈り物を贈った（自分で記録）
  | 'memo_added' // メモを残した

/** 検証のための行動の記録 */
export type Activity = {
  id: string
  grandchild_id: string
  type: ActivityType
  created_at: string
}

// ---- 話題と贈り物（DB には入れない、アプリ内のデータ） ----

export type GiftType = 'item' | 'cash' | 'free'

export type Gift = {
  type: GiftType // item：品物（手配できる） / cash：お金＋ひとこと / free：お金のかからない応援
  name: string
  price: string | null // 値段の目安。free のときは null
  message: string // 添えるひとことの例
}

export type Topic = {
  id: string
  months: number[] // 出す月
  grades: string[] // 出す学年（"j3" のような学年か、"j" のような区分）
  priority: number // 大きいほど優先
  memoCategory?: MemoCategory // この種類のメモがあれば優先する
  title: string
  note: string
  questions: string[] // 後回しにした「聞いてみること」用（今は画面に出さない）
  gifts: [Gift, Gift, Gift]
}

export type Grade = {
  key: string // 例: "j2"
  stage: 'pre' | 'e' | 'j' | 'h' | 'u' | 'adult'
  label: string // 例: "中学2年生"
  short: string // 例: "中2"
}
