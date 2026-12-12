import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { applyFontSize, loadFontSize, saveFontSize, type FontSize } from '@/lib/preferences'
import { cn } from '@/lib/utils'

export function Layout() {
  const [size, setSize] = useState<FontSize>(loadFontSize)

  useEffect(() => {
    applyFontSize(size)
    saveFontSize(size)
  }, [size])

  return (
    <div className="min-h-dvh">
      <header className="border-b-2 border-line-border bg-paper">
        <div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <Link to="/" className="text-xl font-bold text-shu no-underline">
            まごのお祝い帳
          </Link>
          <div className="flex items-center gap-2" role="group" aria-label="文字の大きさ">
            <span className="whitespace-nowrap text-sm text-muted">文字</span>
            {(['normal', 'large'] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => setSize(s)}
                className={cn(
                  'min-h-10 whitespace-nowrap rounded-lg border-2 px-3 text-sm',
                  size === s ? 'border-shu bg-shu-soft font-bold' : 'border-line-border bg-paper',
                )}
              >
                {s === 'normal' ? 'ふつう' : '大きく'}
              </button>
            ))}
          </div>
        </div>
        <div className="mizuhiki h-2" aria-hidden />
      </header>
      <main className="mx-auto max-w-xl px-4 pb-16 pt-5">
        <Outlet />
      </main>
      <Toaster />
    </div>
  )
}
