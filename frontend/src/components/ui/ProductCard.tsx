import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import { productDisplayEmoji } from '@/lib/productVisual'
import type { Product } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { StarRating } from '@/components/ui/StarRating'
import { Window } from '@/components/ui/Window'

export interface ProductCardProps {
  product: Product
  inWishlist?: boolean
  onAddToCart?: (product: Product) => void
  onToggleWishlist?: (product: Product) => void
  onView?: (product: Product) => void
  className?: string
}

const stockLabel = (p: Product) =>
  !p.in_stock ? 'Out of Stock' : p.low_stock ? 'Low Stock' : 'In Stock'

export function ProductCard({
  product,
  inWishlist,
  onAddToCart,
  onToggleWishlist,
  onView,
  className,
}: ProductCardProps) {
  return (
    <Window
      title="PRODUCT // VIEW"
      className={cn('prod-card', className)}
      bodyClassName="flex flex-col gap-2.5 p-3"
    >
      <button
        type="button"
        onClick={() => onView?.(product)}
        aria-label={`View ${product.name}`}
        className="group relative block text-left"
      >
        <div className="flex h-[150px] items-center justify-center border-2 border-border bg-bg-dark">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-[120px] w-[120px] object-contain"
            />
          ) : (
            <span className="text-[64px] drop-shadow-[4px_4px_0_rgba(0,0,0,0.5)] transition-transform group-hover:scale-110">
              {productDisplayEmoji(product.thumbnail_icon, product.category?.name)}
            </span>
          )}
        </div>
        {product.badge && (
          <Badge className="absolute left-2 top-2">{product.badge}</Badge>
        )}
      </button>

      <p className="m-0 text-sm font-bold text-cream">{product.name}</p>
      <StarRating rating={product.rating_avg} count={product.rating_count} />

      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-sm text-yellow">
            {formatCurrency(product.price)}
          </span>
        </div>
        <span
          className={cn(
            'font-body text-[11px]',
            product.in_stock && !product.low_stock && 'text-teal',
            product.low_stock && 'text-orange',
            !product.in_stock && 'text-red-500',
          )}
        >
          {stockLabel(product)}
        </span>
      </div>

      <div className="flex gap-1.5">
        <Button
          size="sm"
          variant="teal"
          className="flex-1"
          disabled={!product.in_stock}
          onClick={() => onAddToCart?.(product)}
        >
          Add to Cart
        </Button>
        <Button
          size="sm"
          variant="purple"
          className="card-action"
          aria-label={`Quick view ${product.name}`}
          onClick={() => onView?.(product)}
        >
          <span className="flex h-6 w-6 items-center justify-center text-[22px] leading-none" aria-hidden="true">👁</span>
        </Button>
        <Button
          size="sm"
          variant={inWishlist ? 'yellow' : 'teal'}
          className="card-action"
          aria-label={`${inWishlist ? 'Remove from' : 'Add to'} wishlist`}
          onClick={() => onToggleWishlist?.(product)}
        >
          <span className="flex h-6 w-6 items-center justify-center text-[24px] leading-none" aria-hidden="true">
            {inWishlist ? '♥' : '♡'}
          </span>
        </Button>
      </div>
    </Window>
  )
}
