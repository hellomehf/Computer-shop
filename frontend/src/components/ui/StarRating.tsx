import { cn } from '@/lib/cn'

export interface StarRatingProps {
  rating: number
  count?: number
  className?: string
}

export function StarRating({ rating, count, className }: StarRatingProps) {
  const filled = Math.round(rating)

  return (
    <span
      className={cn('inline-flex items-center gap-1', className)}
      aria-label={`Rated ${rating} out of 5`}
    >
      <span
        className="flex text-[13px] leading-none tracking-tight"
        aria-hidden="true"
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={i <= filled ? 'text-yellow' : 'text-cream/30'}
          >
            ★
          </span>
        ))}
      </span>
      {count !== undefined && (
        <span className="font-body text-xs text-cream/60">({count})</span>
      )}
    </span>
  )
}
