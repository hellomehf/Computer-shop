import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import type { Order } from '@/types'
import { formatCurrency, formatDate } from '@/lib/format'
import { PageLoader } from '@/components/ui/Spinner'
import { OrderStatusBadge } from '@/lib/orderStatus'
import { Window } from '@/components/ui/Window'

interface DashboardPayload {
  cards: {
    revenue_today: number
    revenue_month: number
    orders_count: number
    pending_orders: number
    products_count: number
    low_stock: number
    customers_count: number
  }
  recent_orders: Order[]
  recent_customers: Array<{ id: number; name: string; email: string; created_at: string }>
}

export function AdminDashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<DashboardPayload>('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(extractApiError(err).message))
  }, [])

  if (error) return <p className="font-display text-xs text-orange">! {error}</p>
  if (!data) return <PageLoader label="LOADING DASHBOARD…" />

  const cards = [
    { label: 'Revenue Today', value: formatCurrency(data.cards.revenue_today), tone: 'text-yellow' },
    { label: 'Revenue This Month', value: formatCurrency(data.cards.revenue_month), tone: 'text-yellow' },
    { label: 'Total Orders', value: String(data.cards.orders_count), tone: 'text-teal' },
    { label: 'Pending Orders', value: String(data.cards.pending_orders), tone: 'text-orange' },
    { label: 'Products', value: String(data.cards.products_count), tone: 'text-teal' },
    { label: 'Low Stock (< 6)', value: String(data.cards.low_stock), tone: 'text-red-500' },
    { label: 'Customers', value: String(data.cards.customers_count), tone: 'text-teal' },
  ]

  return (
    <div>
      <span className="eyebrow">SYS.INFO</span>
      <h1 className="section-title">Admin Dashboard</h1>
      <p className="section-sub mb-6">
        All systems nominal. Revenue flowing like dial-up at 3AM.
      </p>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="win">
            <div className="win-body p-3">
              <div className={`font-display text-lg ${card.tone}`}>{card.value}</div>
              <div className="mt-1 text-xs text-cream/60">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Window title="RECENT_ORDERS.LOG" bodyClassName="p-3">
          {data.recent_orders.length === 0 ? (
            <p className="m-0 py-4 text-center text-sm text-cream/60">No orders yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {data.recent_orders.map((order) => (
                <Link
                  key={order.id}
                  to="#"
                  className="flex items-center justify-between gap-2 border-2 border-border bg-bg-dark p-2 hover:border-cream"
                >
                  <span className="truncate font-body text-[13px] text-cream">
                    {order.order_number}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <OrderStatusBadge status={order.status} />
                    <span className="font-display text-xs text-yellow">
                      {formatCurrency(order.total)}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Window>

        <Window title="NEW_USERS.LOG" bodyClassName="p-3">
          {data.recent_customers.length === 0 ? (
            <p className="m-0 py-4 text-center text-sm text-cream/60">No customers yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {data.recent_customers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between gap-2 border-2 border-border bg-bg-dark p-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-bold text-cream">
                      {customer.name}
                    </span>
                    <span className="block truncate text-xs text-cream/60">{customer.email}</span>
                  </span>
                  <span className="shrink-0 text-xs text-cream/50">
                    {formatDate(customer.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Window>
      </div>
    </div>
  )
}
