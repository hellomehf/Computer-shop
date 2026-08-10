import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/cn'
import { Window } from '@/components/ui/Window'

export interface ModalProps {
  open: boolean
  title: string
  icon?: ReactNode
  onClose: () => void
  children: ReactNode
  className?: string
}

export function Modal({ open, title, icon, onClose, children, className }: ModalProps) {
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
    <div
      className="fixed inset-0 z-[900] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto scroll-row">
        <Window
          title={title}
          icon={icon}
          className={cn('w-full', className)}
          bodyClassName="p-4"
        >
          {children}
        </Window>
      </div>
    </div>,
    document.body,
  )
}
