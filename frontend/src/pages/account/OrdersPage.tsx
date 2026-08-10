import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import type { Order, Paginated } from '@/types'
import { formatCurrency, formatDate } from '@/lib/format'
import { useCart } from '@/contexts/CartContext'
import { useUI } from '@/contexts/UIState'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { OrderStatusBadge } from '@/lib/orderStatus'
import { productDisplayEmoji } from '@/lib/productVisual'

export function OrdersPage() {
  const [orders, setOrders] = useState<Paginated<Order>>({ data: [], meta: {} as Paginated<Order>['meta'] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [reordering, setReordering] = useState<number | null>(null)
  const { pushToast } = useUI()
  const { refresh } = useCart()

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .get<Paginated<Order>>('/account/orders', { params: { page, per_page: 10 } })
      .then((res) => {
        if (active) setOrders(res.data)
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
  }, [page])

  const reorder = async (order: Order) => {
    setReordering(order.id)
    try {
      const res = await api.post<{ message: string; items_added: number }>(
        `/account/orders/${order.id}/reorder`,
      )
      pushToast(res.data.message)
      await refresh()
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    } finally {
      setReordering(null)
    }
  }

  if (loading && orders.data.length === 0) return <PageLoader label="READING ORDER.LOG…" />

  return (
    <div>
      <span className="eyebrow">ORDER.LOG</span>
      <h1 className="section-title">Your Orders</h1>
      {error && <p className="font-display text-xs text-orange">! {error}</p>}

      {orders.data.length === 0 ? (
        <div className="border-2 border-dashed border-border p-8 text-center">
          <p className="m-0 font-display text-[10px] text-teal">NO ORDERS ON FILE</p>
          <p className="mt-2 text-sm text-cream/60">
            When you place an order it will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.data.map((order) => (
            <div key={order.id} className="win">
              <div className="win-titlebar">
                <span>{order.order_number}</span>
                <span className="win-dots" aria-hidden="true">
                  <span className="win-dot">□</span>
                </span>
              </div>
              <div className="win-body p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <OrderStatusBadge status={order.status} />
                    <span className="font-body text-xs text-cream/60">
                      {formatDate(order.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm text-yellow">
                      {formatCurrency(order.total)}
                    </span>
                    <Link
                      to={`/account/orders/${order.order_number}`}
                      className="border-2 border-cream px-2 py-1 font-display text-[8px] text-teal hover:bg-win-face-2"
                    >
                      DETAILS
                    </Link>
                    <Button
                      size="sm"
                      variant="purple"
                      disabled={reordering === order.id}
                      onClick={() => reorder(order)}
                    >
                      ↻ Reorder
                    </Button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t-2 border-border pt-3">
                  {order.items.map((item) => (
                    <span
                      key={item.id}
                      className="flex items-center gap-1.5 border-2 border-border bg-bg-dark px-2 py-1 text-xs text-cream"
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.product_name} className="h-4 w-4 object-contain" />
                      ) : (
                        <span>{productDisplayEmoji(item.thumbnail_icon, item.category_name)}</span>
                      )}
                      {item.product_name} × {item.quantity}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {orders.meta && orders.meta.last_page > 1 && (
            <div className="flex justify-center gap-2 pt-2">
              <Button size="sm" variant="teal" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                ◀ Prev
              </Button>
              <span className="self-center font-body text-sm text-cream/70">
                {orders.meta.current_page} / {orders.meta.last_page}
              </span>
              <Button
                size="sm"
                variant="teal"
                disabled={page >= orders.meta.last_page}
                onClick={() => setPage((p) => p + 1)}
              >
                Next ▶
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
