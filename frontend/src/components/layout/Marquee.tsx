import { cn } from '@/lib/cn'

export interface MarqueeProps {
  items: string[]
  className?: string
  speed?: string
}

export function Marquee({ items, className, speed = 'animate-marquee-14' }: MarqueeProps) {
  const track = [...items, ...items]

  return (
    <div
      aria-hidden="true"
      className={cn(
        'overflow-hidden border-y-3 border-cream',
        'bg-[repeating-linear-gradient(45deg,var(--orange),var(--orange)_12px,var(--purple)_12px,var(--purple)_24px)]',
        className,
      )}
    >
      <div className={cn('flex whitespace-nowrap py-3.5', speed)}>
        {track.map((item, i) => (
          <span
            key={i}
            className="px-8 font-display text-sm text-bg-dark [text-shadow:1px_1px_0_var(--cream)]"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
