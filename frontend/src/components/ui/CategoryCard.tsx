import { Link } from 'react-router-dom'
import type { Category } from '@/types'
import { cn } from '@/lib/cn'

export interface CategoryCardProps {
  category: Category
  className?: string
}

export function CategoryCard({ category, className }: CategoryCardProps) {
  return (
    <Link
      to={`/products?category=${category.slug}`}
      className={cn(
        'cat-card block focus-visible:outline-3 focus-visible:outline-yellow focus-visible:outline-offset-2',
        className,
      )}
      aria-label={`Browse ${category.name}`}
    >
      <div className="win h-full">
        <div className="win-titlebar">
          <span>{category.name.toUpperCase()}.DIR</span>
          <span className="win-dots" aria-hidden="true">
            <span className="win-dot">□</span>
          </span>
        </div>
        <div className="win-body flex flex-col items-start gap-1">
          <div className="flex h-16 w-16 items-center justify-center border-2 border-cream bg-bg-dark text-[34px]">
            {category.icon ?? '🗂'}
          </div>
          <p className="m-0 text-[15px] font-bold text-cream">{category.name}</p>
          <p className="m-0 text-xs text-teal">
            {category.products_count ?? 0} items
          </p>
        </div>
      </div>
    </Link>
  )
}
