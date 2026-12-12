import { CheckCircle2 } from 'lucide-react'
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from './toast'
import { dismissToast, useToasts } from './use-toast'

export function Toaster() {
  const toasts = useToasts()
  return (
    <ToastProvider duration={3500} label="お知らせ">
      {toasts.map((t) => (
        <Toast key={t.id} onOpenChange={(open) => !open && dismissToast(t.id)}>
          <CheckCircle2 className="size-7 shrink-0 text-shu" aria-hidden />
          <div>
            <ToastTitle>{t.title}</ToastTitle>
            {t.description && <ToastDescription>{t.description}</ToastDescription>}
          </div>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  )
}
