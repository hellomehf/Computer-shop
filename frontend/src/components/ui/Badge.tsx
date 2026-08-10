import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type BadgeColor = 'orange' | 'teal' | 'yellow' | 'purple' | 'green' | 'red'

const colors: Record<BadgeColor, string> = {
  orange: 'bg-orange text-bg-dark',
  teal: 'bg-teal text-bg-dark',
  yellow: 'bg-yellow text-bg-dark',
  purple: 'bg-purple text-cream',
  green: 'bg-green-600 text-white',
  red: 'bg-red-600 text-white',
}

export interface BadgeProps {
  color?: BadgeColor
  className?: string
  children: ReactNode
}

export function Badge({ color = 'orange', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center border-2 border-cream px-2 py-0.5 font-display text-[8px] shadow-[2px_2px_0_0_#000]',
        colors[color],
        className,
      )}
    >
      {children}
    </span>
  )
}
