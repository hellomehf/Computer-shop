import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import type { Product, ResourceCollection, Review } from '@/types'
import { formatCurrency } from '@/lib/format'
import { productDisplayEmoji } from '@/lib/productVisual'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useUI } from '@/contexts/UIState'
import { useWishlist } from '@/contexts/WishlistContext'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Badge } from '@/components/ui/Badge'
import { StarRating } from '@/components/ui/StarRating'
import { Window } from '@/components/ui/Window'
import { WiredProductCard } from '@/components/product/WiredProductCard'
import { cn } from '@/lib/cn'

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    setQuantity(1)

    Promise.all([
      api.get<{ data: Product }>(`/products/${slug}`),
      api.get<ResourceCollection<Product>>(`/products/${slug}/related`),
    ])
      .then(([detail, relatedRes]) => {
        if (!active) return
        setProduct(detail.data.data)
        setRelated(relatedRes.data.data.filter((p) => p.id !== detail.data.data.id))
      })
      .catch((err) => {
        if (active) setError(extractApiError(err).message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  if (loading) return <PageLoader label="OPENING FILE.EXE…" />
  if (error || !product) {
    return (
      <div className="wrap py-20 text-center">
        <p className="font-display text-xs text-orange">! {error ?? 'Product not found.'}</p>
        <Link to="/products" className="mt-4 inline-block font-body text-sm text-teal underline">
          Back to catalog
        </Link>
      </div>
    )
  }

  return (
    <>
      <section className="py-10">
        <div className="wrap">
          <nav className="mb-6 font-body text-xs text-cream/60" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-teal">Home</Link>
            {' / '}
            <Link to="/products" className="hover:text-teal">Shop</Link>
            {product.category && (
              <>
                {' / '}
                <Link to={`/products?category=${product.category.slug}`} className="hover:text-teal">
                  {product.category.name}
                </Link>
              </>
            )}
            {' / '}
            <span className="text-cream">{product.name}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="win self-start">
              <div className="win-titlebar">
                <span>{product.name.toUpperCase()}.VIEW</span>
                <span className="win-dots" aria-hidden="true">
                  <span className="win-dot">□</span>
                </span>
              </div>
              <div className="win-body p-4">
                <div className="flex h-[280px] items-center justify-center border-2 border-border bg-bg-dark">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="max-h-[240px] max-w-[240px] object-contain"
                    />
                  ) : (
                    <span className="text-[120px] drop-shadow-[6px_6px_0_rgba(0,0,0,0.5)]">
                      {productDisplayEmoji(product.thumbnail_icon, product.category?.name)}
                    </span>
                  )}
                </div>
                {product.images && product.images.length > 0 && (
                  <div className="scroll-row mt-3">
                    {product.images.map((img) => (
                      <img
                        key={img.id}
                        src={img.url}
                        alt={`${product.name} view ${img.sort_order + 1}`}
                        className="h-20 w-20 border-2 border-border object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {product.badge && <Badge>{product.badge}</Badge>}
              </div>
              <h1 className="m-0 mb-3 text-[clamp(22px,3vw,34px)] text-cream">
                {product.name}
              </h1>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <StarRating rating={product.rating_avg} count={product.rating_count} />
                {product.sku && (
                  <span className="font-body text-xs text-cream/50">
                    SKU: {product.sku}
                  </span>
                )}
              </div>

              <div className="mb-5 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-2xl text-yellow">
                  {formatCurrency(product.price)}
                </span>
                <span
                  className={cn(
                    'font-body text-sm',
                    product.in_stock && !product.low_stock && 'text-teal',
                    product.low_stock && 'text-orange',
                    !product.in_stock && 'text-red-500',
                  )}
                >
                  {!product.in_stock
                    ? 'Out of Stock'
                    : product.low_stock
                      ? 'Low Stock — order soon!'
                      : 'In Stock'}
                </span>
              </div>

              {product.description && (
                <p className="mb-6 text-[15px] leading-relaxed text-[#d8d2f2]">
                  {product.description}
                </p>
              )}

              <div className="mb-6 flex flex-wrap items-center gap-3">
                <div className="flex items-center border-2 border-cream bg-bg-dark">
                  <button
                    className="flex h-10 w-10 items-center justify-center border-r-2 border-cream text-lg text-cream hover:bg-purple"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-display text-sm text-yellow">
                    {quantity}
                  </span>
                  <button
                    className="flex h-10 w-10 items-center justify-center border-l-2 border-cream text-lg text-cream hover:bg-purple"
                    onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <AddToCartButton
                  product={product}
                  quantity={quantity}
                  onAdded={() => setQuantity(1)}
                />
                <WishlistButton product={product} />
              </div>

              {product.specs && Object.keys(product.specs).length > 0 && (
                <Window title="SPECS.SYS" bodyClassName="p-4">
                  <dl className="m-0 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {Object.entries(product.specs).map(([key, value]) => (
                      <div key={key} className="flex flex-col border-2 border-border bg-bg-dark p-2">
                        <dt className="font-display text-[8px] uppercase text-yellow">{key}</dt>
                        <dd className="m-0 text-[13px] text-cream">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </Window>
              )}
            </div>
          </div>
        </div>
      </section>

      <ReviewsSection product={product} />

      {related.length > 0 && (
        <section className="pt-0">
          <div className="wrap">
            <span className="eyebrow">RELATED_FILES</span>
            <h2 className="section-title">You Might Also Like</h2>
            <div className="grid-3">
              {related.slice(0, 6).map((p) => (
                <WiredProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

function AddToCartButton({
  product,
  quantity,
  onAdded,
}: {
  product: Product
  quantity: number
  onAdded: () => void
}) {
  const { addItem } = useCart()
  const { openCart, pushToast } = useUI()
  const [busy, setBusy] = useState(false)

  const handle = async () => {
    setBusy(true)
    try {
      await addItem(product.id, quantity)
      pushToast(`${product.name} added to cart.`)
      onAdded()
      openCart()
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button size="sm" variant="teal" className="px-6 py-3 text-sm" disabled={!product.in_stock || busy} onClick={handle}>
      {product.in_stock ? `Add to Cart — ${formatCurrency(product.price * quantity)}` : 'Sold Out'}
    </Button>
  )
}

function WishlistButton({ product }: { product: Product }) {
  const { user } = useAuth()
  const { isWishlisted, toggle } = useWishlist()
  const { pushToast, openAuthPrompt } = useUI()
  const inWishlist = isWishlisted(product.id)

  const handle = async () => {
    if (!user) {
      openAuthPrompt()
      return
    }
    try {
      await toggle(product.id)
    } catch {
      pushToast('Could not update your wishlist. Please try again.', 'error')
    }
  }

  return (
    <Button size="sm" variant={inWishlist ? 'yellow' : 'purple'} className="px-5 py-3" onClick={handle}>
      {inWishlist ? '♥ In Wishlist' : '♡ Save'}
    </Button>
  )
}

function ReviewsSection({ product }: { product: Product }) {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>(product.reviews ?? [])
  const [summary] = useState(product.reviews_summary)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { pushToast } = useUI()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      const res = await api.post<{ message: string; review: Review }>(
        `/products/${product.slug}/reviews`,
        { rating, comment },
      )
      setReviews((prev) => [res.data.review, ...prev])
      setComment('')
      setMessage('Review posted. Thanks for the feedback!')
      pushToast('Review posted.')
    } catch (err) {
      const apiError = extractApiError(err)
      setError(apiError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="pt-0">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <span className="eyebrow">README.TXT</span>
          <h2 className="section-title">Customer Reviews</h2>
          {summary && summary.total > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-4">
              <span className="font-display text-4xl text-yellow">
                {product.rating_avg.toFixed(1)}
              </span>
              <div>
                <StarRating rating={product.rating_avg} />
                <p className="m-0 mt-1 font-body text-xs text-cream/60">
                  {summary.total} review{summary.total === 1 ? '' : 's'}
                </p>
              </div>
            </div>
          )}
          <div className="space-y-4">
            {reviews.length === 0 && (
              <p className="font-body text-sm text-cream/60">
                No reviews yet — be the first to write one!
              </p>
            )}
            {reviews.map((review) => (
              <div key={review.id} className="border-2 border-border bg-bg-dark p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center border-2 border-cream bg-purple text-sm">
                      {review.user.avatar ?? '👤'}
                    </span>
                    <span className="text-[13px] font-bold text-cream">
                      {review.user.name}
                    </span>
                  </span>
                  <StarRating rating={review.rating} />
                </div>
                <p className="m-0 text-sm text-[#d8d2f2]">{review.comment}</p>
                {review.is_verified_purchase && (
                  <span className="mt-2 inline-block font-display text-[8px] text-teal">
                    ✓ VERIFIED PURCHASE
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="win self-start">
          <div className="win-titlebar">
            <span>WRITE_REVIEW.EXE</span>
            <span className="win-dots" aria-hidden="true">
              <span className="win-dot">□</span>
            </span>
          </div>
          <div className="win-body p-4">
            {!user ? (
              <div className="text-center">
                <p className="font-display text-[10px] text-teal">LOGIN REQUIRED</p>
                <p className="mt-2 text-[13px] text-cream/60">
                  Sign in to share your experience.
                </p>
                <ButtonLink className="mt-3" size="sm" to="/login">
                  Sign In
                </ButtonLink>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-3">
                <div>
                  <span className="mb-1.5 block font-display text-[9px] text-yellow">
                    YOUR RATING
                  </span>
                  <div className="flex gap-1 text-2xl">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        key={i}
                        type="button"
                        className={i <= rating ? 'text-yellow' : 'text-cream/30'}
                        onClick={() => setRating(i)}
                        aria-label={`Rate ${i} star${i === 1 ? '' : 's'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <label htmlFor="reviewComment" className="sr-only">
                  Your review
                </label>
                <textarea
                  id="reviewComment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How does it feel to press these buttons?"
                  required
                  className="min-h-[110px] border-2 border-cream bg-bg-dark p-2.5 font-body text-sm text-cream outline-none placeholder:text-cream/40 focus:border-yellow"
                />
                <Button type="submit" disabled={busy} size="sm">
                  {busy ? 'Posting…' : 'Post Review'}
                </Button>
                {message && <p className="m-0 text-xs text-teal">✓ {message}</p>}
                {error && <p className="m-0 text-xs text-orange">! {error}</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
