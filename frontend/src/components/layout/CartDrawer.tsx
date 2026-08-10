import { useCart } from '@/contexts/CartContext'
import { useUI } from '@/contexts/UIState'
import { Drawer } from '@/components/ui/Drawer'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { formatCurrency } from '@/lib/format'
import { productDisplayEmoji } from '@/lib/productVisual'
import { Spinner } from '@/components/ui/Spinner'

export function CartDrawer() {
  const { cart, itemsCount, subtotal, shipping, total, loading, updateItem, removeItem } = useCart()
  const { cartOpen, closeCart } = useUI()

  return (
    <Drawer
      open={cartOpen}
      onClose={closeCart}
      title="CART.EXE"
      side="right"
      bodyClassName="flex flex-col p-0"
    >
      <div className="flex-1 space-y-3.5 overflow-y-auto scroll-row p-4">
        {loading && !cart ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <span className="text-4xl" aria-hidden="true">
              🗑
            </span>
            <p className="m-0 font-display text-[10px] text-teal">
              CART IS EMPTY
            </p>
            <p className="m-0 text-[13px] text-cream/60">
              Nothing here yet. Go grab some gear.
            </p>
            <ButtonLink
              to="/products"
              size="sm"
              variant="teal"
              onClick={closeCart}
              className="mt-2"
            >
              Browse Catalog
            </ButtonLink>
          </div>
        ) : (
          cart.items.map((item) => (
            <div
              key={item.id}
              className="flex gap-2.5 border-2 border-border bg-bg-dark p-2"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden border-2 border-border bg-win-face-2 text-[22px]">
                {item.product.image ? (
                  <img src={item.product.image} alt={item.product.name} className="h-full w-full object-contain p-0.5" />
                ) : (
                  <span>{productDisplayEmoji(item.product.thumbnail_icon, item.product.category?.name)}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-[13px] font-bold text-cream">
                  {item.product.name}
                </p>
                <p className="m-0 text-xs text-yellow">
                  {formatCurrency(item.line_total)}
                </p>
                <div className="qty-row mt-1.5 flex items-center gap-1.5">
                  <button
                    className="flex h-[22px] w-[22px] items-center justify-center border-2 border-cream bg-purple text-xs text-cream"
                    onClick={() => updateItem(item.id, Math.max(1, item.quantity - 1))}
                    aria-label={`Decrease quantity of ${item.product.name}`}
                  >
                    -
                  </button>
                  <span className="w-5 text-center text-[13px]">
                    {item.quantity}
                  </span>
                  <button
                    className="flex h-[22px] w-[22px] items-center justify-center border-2 border-cream bg-purple text-xs text-cream"
                    onClick={() => updateItem(item.id, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.product.name}`}
                  >
                    +
                  </button>
                  <button
                    className="ml-auto border-2 border-transparent font-body text-xs text-orange hover:border-orange"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.product.name} from cart`}
                  >
                    ✕ Remove
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {cart && cart.items.length > 0 && (
        <div className="border-t-2 border-cream bg-bg-dark p-4">
          <div className="summary-row flex justify-between text-[13px]">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="summary-row flex justify-between text-[13px]">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
          </div>
          <div className="summary-row summary-total mt-1 flex justify-between font-display text-sm text-yellow">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
          {shipping > 0 && (
            <p className="mb-2 mt-2 font-body text-xs text-teal">
              Add {formatCurrency(75 - subtotal)} more for FREE shipping
            </p>
          )}
          <ButtonLink
            to="/checkout"
            variant="primary"
            className="mt-2.5 w-full justify-center"
            onClick={closeCart}
          >
            Checkout →
          </ButtonLink>
          <p className="mt-2 text-center font-body text-xs text-cream/60">
            {itemsCount} item{itemsCount === 1 ? '' : 's'} in cart
          </p>
        </div>
      )}
    </Drawer>
  )
}
