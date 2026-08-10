import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWishlist } from '@/contexts/WishlistContext'
import { WiredProductCard } from '@/components/product/WiredProductCard'
import { PageLoader } from '@/components/ui/Spinner'
import { ButtonLink } from '@/components/ui/ButtonLink'

export function WishlistPage() {
  const { items, count } = useWishlist()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // items are populated by the provider; just reveal after first frame
    const t = window.setTimeout(() => setLoading(false), 50)
    return () => window.clearTimeout(t)
  }, [])

  if (loading) return <PageLoader label="LOADING SAVED.GAM…" />

  return (
    <div>
      <span className="eyebrow">SAVED.GAM</span>
      <h1 className="section-title">Your Wishlist</h1>

      {count === 0 ? (
        <div className="border-2 border-dashed border-border p-8 text-center">
          <span className="mb-3 block text-4xl" aria-hidden="true">
            ♡
          </span>
          <p className="m-0 font-display text-[10px] text-teal">WISHLIST IS EMPTY</p>
          <p className="mt-2 text-sm text-cream/60">
            Tap the heart on any product to save it here.
          </p>
          <ButtonLink to="/products" size="sm" variant="teal" className="mt-4">
            Browse Catalog
          </ButtonLink>
        </div>
      ) : (
        <>
          <p className="section-sub">
            {count} saved item{count === 1 ? '' : 's'} — grab them before they sell out.
          </p>
          <div className="grid-3">
            {items.map((item) => (
              <WiredProductCard key={item.id} product={item.product} />
            ))}
          </div>
          <p className="mt-6 text-center text-sm">
            <Link to="/products" className="text-teal underline">
              ← Keep browsing
            </Link>
          </p>
        </>
      )}
    </div>
  )
}
