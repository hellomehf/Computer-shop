import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartProvider, useCart } from '@/contexts/CartContext'
import type { Cart } from '@/types'

const { get, post, patch, del } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  del: vi.fn(),
}))

vi.mock('@/lib/api', () => ({
  default: {
    get: (...args: unknown[]) => get(...args),
    post: (...args: unknown[]) => post(...args),
    patch: (...args: unknown[]) => patch(...args),
    delete: (...args: unknown[]) => del(...args),
  },
  getCartToken: () => 'guest-token',
  setCartToken: vi.fn(),
  clearCartToken: vi.fn(),
  getToken: () => null,
  setToken: vi.fn(),
  clearToken: vi.fn(),
}))

const wrappedCart: Cart = {
  id: 1,
  token: 'guest-token',
  items_count: 2,
  items_total: 1,
  subtotal: 20,
  shipping: 4.99,
  items: [
    {
      id: 9,
      quantity: 2,
      unit_price: 10,
      line_total: 20,
      product: {
        id: 5,
        name: 'Retro RGB Keyboard',
        slug: 'retro-rgb-keyboard',
        price: 10,
        thumbnail_icon: 'kb',
      } as never,
    },
  ],
}

function Probe() {
  const { cart, itemsCount, addItem } = useCart()

  return (
    <div>
      <span data-testid="count">{itemsCount}</span>
      <span data-testid="items">{cart?.items.length ?? 'null'}</span>
      <button onClick={() => addItem(5)}>add</button>
    </div>
  )
}

describe('CartProvider', () => {
  beforeEach(() => {
    get.mockReset()
    post.mockReset()
  })

  it('unwraps the wrapped /cart response so cart.items is readable', async () => {
    get.mockResolvedValue({ data: { data: wrappedCart } })

    render(
      <CartProvider>
        <Probe />
      </CartProvider>,
    )

    expect(await screen.findByTestId('items')).toHaveTextContent('1')
    expect(screen.getByTestId('count')).toHaveTextContent('2')
  })

  it('unwraps the wrapped add-to-cart response', async () => {
    get.mockResolvedValue({ data: { data: wrappedCart } })
    post.mockResolvedValue({
      data: {
        data: {
          ...wrappedCart,
          items_count: 3,
          items_total: 2,
        },
      },
    })

    render(
      <CartProvider>
        <Probe />
      </CartProvider>,
    )

    await userEvent.click(await screen.findByRole('button', { name: 'add' }))

    expect(post).toHaveBeenCalledWith('/cart/items', {
      product_id: 5,
      quantity: 1,
    })
    expect(screen.getByTestId('count')).toHaveTextContent('3')
  })
})
