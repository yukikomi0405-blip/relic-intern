import * as React from 'react'

// 小さなトーストの仕組み。toast({ title }) で、画面の上に知らせを出す
export type ToastItem = { id: number; title: string; description?: string }

let items: ToastItem[] = []
let nextId = 1
const listeners = new Set<(list: ToastItem[]) => void>()

function emit() {
  for (const l of listeners) l(items)
}

export function toast(input: { title: string; description?: string }) {
  const item = { id: nextId++, ...input }
  items = [...items, item].slice(-2) // 同時に出すのは2つまで
  emit()
  return item.id
}

export function dismissToast(id: number) {
  items = items.filter((t) => t.id !== id)
  emit()
}

export function useToasts(): ToastItem[] {
  const [list, setList] = React.useState(items)
  React.useEffect(() => {
    listeners.add(setList)
    return () => {
      listeners.delete(setList)
    }
  }, [])
  return list
}
