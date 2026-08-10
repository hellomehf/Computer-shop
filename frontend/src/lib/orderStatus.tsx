import type { OrderStatus, PaymentStatus } from '@/types'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'bg-yellow text-bg-dark',
  paid: 'bg-teal text-bg-dark',
  processing: 'bg-purple text-cream',
  shipped: 'bg-teal text-bg-dark',
  delivered: 'bg-green-600 text-white',
  cancelled: 'bg-red-600 text-white',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  refunded: 'Refunded',
  failed: 'Failed',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex border-2 border-cream px-2 py-0.5 font-display text-[8px] ${ORDER_STATUS_COLOR[status] ?? 'bg-win-face-2 text-cream'}`}
    >
      {ORDER_STATUS_LABEL[status] ?? status}
    </span>
  )
}
