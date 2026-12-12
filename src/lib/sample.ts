// 初めて開いたときに、見本の孫を1人入れる
import { createGrandchild, addMemo, deleteGrandchild, listGrandchildren, markInitialized } from './repository'
import { toDay } from './dates'
import { sampleBirthday } from './school'

export const SAMPLE_NAME = '見本のはるちゃん'

export async function ensureSample(today = new Date()): Promise<void> {
  if (!(await markInitialized())) return
  const child = await createGrandchild({ name: SAMPLE_NAME, birthday: sampleBirthday(today), is_sample: true })
  await addMemo({ grandchild_id: child.id, date: toDay(today), category: 'club', text: 'バスケ部に入った' })
}

export async function removeSamples(): Promise<void> {
  const list = await listGrandchildren()
  for (const g of list.filter((x) => x.is_sample)) await deleteGrandchild(g.id)
}
