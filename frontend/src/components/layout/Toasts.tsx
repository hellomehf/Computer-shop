import { cn } from '@/lib/cn'
import { useUI } from '@/contexts/UIState'

const TONE = {
  success: 'bg-teal text-bg-dark',
  error: 'bg-red-600 text-white',
  info: 'bg-yellow text-bg-dark',
}

export function Toasts() {
  const { toasts, dismissToast } = useUI()

  return (
    <div
      className="pointer-events-none fixed bottom-6 right-6 z-[950] flex w-[300px] flex-col gap-3"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => dismissToast(toast.id)}
          className={cn(
            'pointer-events-auto border-2 border-cream px-4 py-3 text-left font-body text-sm font-semibold shadow-[4px_4px_0_0_#000]',
            TONE[toast.type],
          )}
        >
          {toast.message}
        </button>
      ))}
    </div>
  )
}
