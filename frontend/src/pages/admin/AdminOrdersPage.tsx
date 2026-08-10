import { useCallback, useEffect, useState } from 'react'
import api, { extractApiError } from '@/lib/api'
import type { Order, OrderStatus, Paginated } from '@/types'
import { formatCurrency, formatDate } from '@/lib/format'
import { useUI } from '@/contexts/UIState'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageLoader } from '@/components/ui/Spinner'
import { Window } from '@/components/ui/Window'
import { ORDER_STATUS_LABEL, OrderStatusBadge } from '@/lib/orderStatus'
import { productDisplayEmoji } from '@/lib/productVisual'

const STATUSES: OrderStatus[] = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled']

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Paginated<Order>>({ data: [], meta: {} as Paginated<Order>['meta'] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState<Order | null>(null)
  const { pushToast } = useUI()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<Paginated<Order>>('/admin/orders', {
        params: { page, per_page: 15, search: search || undefined, status: status || undefined },
      })
      setOrders(res.data)
      setError(null)
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => {
    void load()
  }, [load])

  const updateStatus = async (order: Order, nextStatus: OrderStatus) => {
    try {
      const res = await api.patch<{ message: string; order: Order }>(
        `/admin/orders/${order.id}/status`,
        { status: nextStatus },
      )
      pushToast(res.data.message)
      setOrders((prev) => ({
        ...prev,
        data: prev.data.map((o) => (o.id === order.id ? res.data.order : o)),
      }))
      if (detail?.id === order.id) setDetail(res.data.order)
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    }
  }

  const refund = async (order: Order) => {
    try {
      const res = await api.post<{ message: string; order: Order }>(`/admin/orders/${order.id}/refund`)
      pushToast(res.data.message)
      setOrders((prev) => ({
        ...prev,
        data: prev.data.map((o) => (o.id === order.id ? res.data.order : o)),
      }))
      if (detail?.id === order.id) setDetail(res.data.order)
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    }
  }

  const meta = orders.meta
  const lastPage = meta?.last_page ?? 1

  return (
    <div>
      <span className="eyebrow">ORDER_DB</span>
      <h1 className="section-title">Orders</h1>

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_180px]">
        <Input
          id="adminOrderSearch"
          placeholder="Search order #, name or email…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
      </div>

      {error && <p className="mb-4 font-display text-xs text-orange">! {error}</p>}

      {loading && orders.data.length === 0 ? (
        <PageLoader label="READING ORDER_DB…" />
      ) : (
        <Window title="ORDER_DB.SQL" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead>
                <tr className="border-b-2 border-cream bg-win-face-2">
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">ORDER</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">TOTAL</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">STATUS</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">PAYMENT</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">DATE</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {orders.data.map((order) => (
                  <tr key={order.id} className="border-b-2 border-border last:border-0">
                    <td className="px-3 py-2">
                      <button
                        className="font-bold text-teal underline hover:text-yellow"
                        onClick={() => setDetail(order)}
                      >
                        {order.order_number}
                      </button>
                    </td>
                    <td className="px-3 py-2 font-display text-xs text-yellow">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-3 py-2">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-3 py-2 text-xs text-cream/70">
                      {order.payment_status.toUpperCase()}
                    </td>
                    <td className="px-3 py-2 text-xs text-cream/50">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-3 py-2">
                      <Select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) updateStatus(order, e.target.value as OrderStatus)
                          e.target.value = ''
                        }}
                        className="w-auto py-1 text-xs"
                      >
                        <option value="" disabled>
                          Set status…
                        </option>
                        {STATUSES.filter((s) => s !== order.status).map((s) => (
                          <option key={s} value={s}>
                            {ORDER_STATUS_LABEL[s]}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {orders.data.length === 0 && (
            <p className="m-0 p-6 text-center text-sm text-cream/60">No orders match.</p>
          )}
        </Window>
      )}

      {lastPage > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          <Button size="sm" variant="teal" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ◀ Prev
          </Button>
          <span className="self-center font-body text-sm text-cream/70">
            {meta?.current_page ?? 1} / {lastPage}
          </span>
          <Button size="sm" variant="teal" disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>
            Next ▶
          </Button>
        </div>
      )}

      <Modal
        open={detail !== null}
        onClose={() => setDetail(null)}
        title={`ORDER — ${detail?.order_number ?? ''}`}
        className="max-w-2xl"
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <OrderStatusBadge status={detail.status} />
              <span className="font-body text-xs text-cream/60">
                {formatDate(detail.created_at)} · {detail.payment_status.toUpperCase()}
              </span>
              {detail.payment_status === 'paid' && detail.status !== 'cancelled' && (
                <Button size="sm" variant="ghost" className="px-2 text-orange" onClick={() => refund(detail)}>
                  Refund
                </Button>
              )}
            </div>
            <div className="space-y-2">
              {detail.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2 border-2 border-border bg-bg-dark p-2">
                  {item.image ? (
                    <img src={item.image} alt={item.product_name} className="h-8 w-8 object-contain" />
                  ) : (
                    <span className="text-xl">{productDisplayEmoji(item.thumbnail_icon, item.category_name)}</span>
                  )}
                  <span className="flex-1 truncate text-sm text-cream">
                    {item.product_name} × {item.quantity}
                  </span>
                  <span className="font-display text-xs text-yellow">
                    {formatCurrency(item.line_total)}
                  </span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 border-t-2 border-border pt-3 text-sm">
              <div className="text-cream/60">
                <div className="font-display text-[8px] text-yellow">SHIP TO</div>
                <p className="m-0 mt-1 text-cream">
                  {detail.shipping_address.line1}, {detail.shipping_address.city}{' '}
                  {detail.shipping_address.postal_code}, {detail.shipping_address.country}
                </p>
              </div>
              <div className="text-cream/60">
                <div className="font-display text-[8px] text-yellow">TOTALS</div>
                <p className="m-0 mt-1 text-cream">
                  Subtotal {formatCurrency(detail.subtotal)}
                  <br />
                  Shipping {detail.shipping === 0 ? 'FREE' : formatCurrency(detail.shipping)}
                  <br />
                  Total{' '}
                  <span className="font-display text-yellow">{formatCurrency(detail.total)}</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
