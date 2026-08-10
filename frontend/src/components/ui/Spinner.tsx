import { cn } from '@/lib/cn'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block h-5 w-5 animate-spin border-2 border-cream/30 border-t-teal',
        className,
      )}
    />
  )
}

export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 font-display text-[10px] text-teal">
      <Spinner className="h-8 w-8" />
      {label}
    </div>
  )
}
