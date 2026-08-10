import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface WindowProps extends HTMLAttributes<HTMLDivElement> {
  title: string
  icon?: ReactNode
  bodyClassName?: string
  children?: ReactNode
}

export function Window({
  title,
  icon,
  className,
  bodyClassName,
  children,
  ...props
}: WindowProps) {
  return (
    <div className={cn('win', className)} {...props}>
      <div className="win-titlebar">
        <span className="flex min-w-0 items-center gap-2 truncate">
          {icon}
          {title}
        </span>
        <span className="win-dots" aria-hidden="true">
          <span className="win-dot">–</span>
          <span className="win-dot">
            <span className="win-dot-square" />
          </span>
          <span className="win-dot">×</span>
        </span>
      </div>
      <div className={cn('win-body', bodyClassName)}>{children}</div>
    </div>
  )
}
