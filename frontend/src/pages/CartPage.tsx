import { Link } from 'react-router-dom'
import { useCart } from '@/contexts/CartContext'
import { formatCurrency } from '@/lib/format'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { Window } from '@/components/ui/Window'
import { productDisplayEmoji } from '@/lib/productVisual'

export function CartPage() {
  const {
    cart,
    initialized,
    loading,
    subtotal,
    shipping,
    total,
    updateItem,
    removeItem,
    clearCart,
  } = useCart()

  if (!initialized || (loading && !cart)) {
    return (
      <section className="py-20">
        <div className="wrap flex justify-center">
          <Spinner className="h-8 w-8" />
        </div>
      </section>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <section className="py-20">
        <div className="wrap max-w-xl text-center">
          <span className="mb-4 block text-5xl" aria-hidden="true">
            🗑
          </span>
          <h1 className="section-title">CART.EXE is empty</h1>
          <p className="section-sub mx-auto mb-6">
            No files in your cart. Time to browse the catalog.
          </p>
          <ButtonLink to="/products" variant="primary">
            Browse Catalog
          </ButtonLink>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12">
      <div className="wrap">
        <span className="eyebrow">C:\CART\TOTAL.TXT</span>
        <h1 className="section-title">Your Cart</h1>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 border-2 border-border bg-bg-dark p-3"
              >
                <Link
                  to={`/products/${item.product.slug}`}
                  className="flex h-16 w-16 shrink-0 items-center justify-center border-2 border-border bg-win-face-2 text-[30px]"
                >
                  {item.product.image ? (
                    <img src={item.product.image} alt={item.product.name} className="h-full w-full object-contain p-0.5" />
                  ) : (
                    <span>{productDisplayEmoji(item.product.thumbnail_icon, item.product.category?.name)}</span>
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="text-[14px] font-bold text-cream hover:text-yellow"
                  >
                    {item.product.name}
                  </Link>
                  <p className="m-0 mt-1 font-body text-xs text-cream/60">
                    {formatCurrency(item.unit_price)} each
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      className="flex h-7 w-7 items-center justify-center border-2 border-cream bg-purple text-sm text-cream"
                      onClick={() => updateItem(item.id, Math.max(1, item.quantity - 1))}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-display text-sm text-yellow">
                      {item.quantity}
                    </span>
                    <button
                      className="flex h-7 w-7 items-center justify-center border-2 border-cream bg-purple text-sm text-cream"
                      onClick={() => updateItem(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto px-2 text-xs text-orange"
                      onClick={() => removeItem(item.id)}
                    >
                      ✕ Remove
                    </Button>
                  </div>
                </div>
                <div className="self-center font-display text-sm text-yellow">
                  {formatCurrency(item.line_total)}
                </div>
              </div>
            ))}

            <div className="flex justify-end pt-2">
              <Button size="sm" variant="ghost" onClick={clearCart}>
                Clear entire cart
              </Button>
            </div>
          </div>

          <Window title="SUMMARY.EXE" className="self-start" bodyClassName="p-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cream/70">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-cream/70">Shipping</span>
                <span>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="font-body text-xs text-teal">
                  Add {formatCurrency(75 - subtotal)} more for free shipping.
                </p>
              )}
              <div className="flex justify-between border-t-2 border-border pt-2 font-display text-sm text-yellow">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
            <ButtonLink to="/checkout" variant="primary" className="mt-4 w-full justify-center">
              Proceed to Checkout →
            </ButtonLink>
            <ButtonLink to="/products" variant="ghost" className="mt-2 w-full justify-center text-xs">
              ← Continue Shopping
            </ButtonLink>
          </Window>
        </div>
      </div>
    </section>
  )
}
