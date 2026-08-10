import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import type { Order } from '@/types'
import { formatCurrency, formatDate } from '@/lib/format'
import { useCart } from '@/contexts/CartContext'
import { useUI } from '@/contexts/UIState'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { Window } from '@/components/ui/Window'
import { OrderStatusBadge } from '@/lib/orderStatus'
import { productDisplayEmoji } from '@/lib/productVisual'

export function OrderDetailPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const { pushToast } = useUI()
  const { refresh } = useCart()

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .get<{ data: Order }>(`/account/orders/${orderNumber}`)
      .then((res) => {
        if (active) setOrder(res.data.data)
      })
      .catch((err) => {
        if (active) {
          const status = (err as { response?: { status?: number } })?.response?.status
          setError(status === 404 ? 'Order not found.' : extractApiError(err).message)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [orderNumber])

  if (loading) return <PageLoader label="OPENING ORDER.EXE…" />

  if (error || !order) {
    return (
      <div className="py-10 text-center">
        <p className="font-display text-xs text-orange">! {error ?? 'Order not found.'}</p>
        <Link to="/account/orders" className="mt-3 inline-block text-sm text-teal underline">
          ← Back to orders
        </Link>
      </div>
    )
  }

  const reorder = async () => {
    try {
      const res = await api.post<{ message: string }>(`/account/orders/${order.id}/reorder`)
      pushToast(res.data.message)
      await refresh()
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    }
  }

  return (
    <div>
      <span className="eyebrow">ORDER — {order.order_number}</span>
      <h1 className="section-title">Order Details</h1>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <OrderStatusBadge status={order.status} />
        <span className="font-body text-xs text-cream/60">
          Placed {formatDate(order.created_at)} · {order.payment_method.toUpperCase()}
        </span>
        <Button size="sm" variant="purple" onClick={reorder}>
          ↻ Reorder All
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Window title="ITEMS.LST" bodyClassName="p-4">
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 border-2 border-border bg-bg-dark p-2.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden border-2 border-border bg-win-face-2 text-[24px]">
                  {item.image ? (
                    <img src={item.image} alt={item.product_name} className="h-full w-full object-contain p-0.5" />
                  ) : (
                    <span>{productDisplayEmoji(item.thumbnail_icon, item.category_name)}</span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate text-sm font-bold text-cream">
                    {item.product_name}
                  </p>
                  <p className="m-0 text-xs text-cream/60">
                    {formatCurrency(item.unit_price)} × {item.quantity}
                  </p>
                </div>
                <span className="font-display text-sm text-yellow">
                  {formatCurrency(item.line_total)}
                </span>
              </div>
            ))}
          </div>
        </Window>

        <div className="space-y-4">
          <Window title="TOTAL.TXT" bodyClassName="p-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-cream/70">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cream/70">Shipping</span>
                <span>{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cream/70">Tax</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-teal">
                  <span>Discount{order.coupon ? ` (${order.coupon.code})` : ''}</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-border pt-2 font-display text-sm text-yellow">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </Window>

          <Window title="SHIP_TO.TXT" bodyClassName="p-4">
            <dl className="m-0 space-y-1 font-body text-sm">
              <div className="flex justify-between">
                <dt className="text-cream/60">Status</dt>
                <dd className="m-0 text-teal">{order.status.toUpperCase()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cream/60">Method</dt>
                <dd className="m-0 text-cream">{order.shipping_method.toUpperCase()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cream/60">Payment</dt>
                <dd className="m-0 text-cream">{order.payment_status.toUpperCase()}</dd>
              </div>
              {order.paid_at && (
                <div className="flex justify-between">
                  <dt className="text-cream/60">Paid</dt>
                  <dd className="m-0 text-cream">{formatDate(order.paid_at)}</dd>
                </div>
              )}
              <div className="mt-2 border-t-2 border-border pt-2">
                <dt className="text-cream/60">Deliver to</dt>
                <dd className="m-0 mt-1 text-cream">
                  {order.shipping_address.line1}
                  {order.shipping_address.line2 ? `, ${order.shipping_address.line2}` : ''}
                  <br />
                  {order.shipping_address.city}
                  {order.shipping_address.state ? `, ${order.shipping_address.state}` : ''}{' '}
                  {order.shipping_address.postal_code}
                  <br />
                  {order.shipping_address.country}
                </dd>
              </div>
            </dl>
          </Window>
        </div>
      </div>
    </div>
  )
}
