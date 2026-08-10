import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/cn'

export interface DrawerProps {
  open: boolean
  title?: ReactNode
  onClose: () => void
  children: ReactNode
  side?: 'right' | 'left'
  className?: string
  bodyClassName?: string
}

export function Drawer({
  open,
  title,
  onClose,
  children,
  side = 'right',
  className,
  bodyClassName,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[900]" aria-hidden="true">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        className={cn(
          'absolute inset-y-0 flex w-full max-w-[380px] flex-col bg-win-face',
          side === 'right' ? 'right-0 border-l-2 border-cream' : 'left-0 border-r-2 border-cream',
          'shadow-[0_0_24px_0_#000]',
          className,
        )}
      >
        <div className="win-titlebar">
          <span className="truncate">{title ?? 'Window'}</span>
          <button
            className="win-dot ml-3"
            onClick={onClose}
            aria-label="Close panel"
          >
            ×
          </button>
        </div>
        <div className={cn('flex-1 overflow-y-auto scroll-row p-4', bodyClassName)}>
          {children}
        </div>
      </aside>
    </div>,
    document.body,
  )
}
