import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'teal' | 'purple' | 'yellow'
type Size = 'default' | 'sm' | 'icon'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children?: ReactNode
}

const base =
  'inline-flex select-none items-center justify-center gap-2 border-2 border-cream ' +
  'transition-[background,box-shadow,transform] duration-100 ease-out ' +
  'focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2 ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-[inherit]'

const variants: Record<Variant, string> = {
  primary: 'bg-orange font-display text-[10px] text-bg-dark hover:bg-yellow',
  secondary: 'bg-teal font-display text-[10px] text-bg-dark hover:bg-yellow',
  ghost:
    'bg-transparent font-display text-[10px] text-cream hover:bg-win-face-2',
  teal: 'bg-teal font-body text-xs font-bold text-bg-dark hover:bg-yellow',
  purple:
    'bg-purple font-body text-xs font-bold text-cream hover:bg-win-face-2',
  yellow: 'bg-yellow font-body text-xs font-bold text-bg-dark hover:bg-orange',
}

const sizes: Record<Size, string> = {
  default:
    'px-[18px] py-3 shadow-hard active:translate-x-1 active:translate-y-1 active:shadow-none',
  sm: 'px-[10px] py-2 shadow-hard-sm active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
  icon: 'h-[34px] w-[34px] bg-win-face-2 text-[15px] shadow-[2px_2px_0_0_#000] hover:bg-purple active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
}

export function buttonStyles(
  variant: Variant = 'primary',
  size: Size = 'default',
  className?: string,
): string {
  return cn(base, variants[variant], sizes[size], className)
}

export function Button({
  variant = 'primary',
  size = 'default',
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles(variant, size, className)}
      {...props}
    >
      {children}
    </button>
  )
}
