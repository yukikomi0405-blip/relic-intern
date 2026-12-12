import { BackButton } from './BackButton'

export function NotFound({ message = 'ページが見つかりませんでした。' }: { message?: string }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg">{message}</p>
      <BackButton label="ホームへ" />
    </div>
  )
}
