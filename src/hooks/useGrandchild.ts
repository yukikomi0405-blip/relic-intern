import { useCallback, useEffect, useState } from 'react'
import { getGrandchild, listMemos } from '@/lib/repository'
import { pickTopic, type Picked } from '@/lib/school'
import type { Grandchild, Memo } from '@/types'

/** 孫1人分のデータ（登録・メモ・今の話題）を読む */
export function useGrandchild(id: string | undefined) {
  const [state, setState] = useState<{
    loading: boolean
    child: Grandchild | null
    memos: Memo[]
    picked: Picked | null
  }>({ loading: true, child: null, memos: [], picked: null })

  const reload = useCallback(async () => {
    if (!id) return
    const child = await getGrandchild(id)
    const memos = child ? await listMemos(child.id) : []
    setState({ loading: false, child, memos, picked: child ? pickTopic(child, new Date(), memos) : null })
  }, [id])

  useEffect(() => {
    void reload()
  }, [reload])

  return { ...state, reload }
}
