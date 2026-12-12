import type { Picked } from '@/lib/school'
import type { Grandchild } from '@/types'

/** 画面の上に出す「はるちゃん（中2） 夏の大会の時期です」 */
export function ChildContext({ child, picked }: { child: Grandchild; picked: Picked }) {
  return (
    <p className="mb-1 font-bold text-shu-dark">
      {child.name}（{picked.grade.short}）<span className="ml-3">{picked.topic.title}</span>
    </p>
  )
}
