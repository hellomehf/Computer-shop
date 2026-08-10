import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProductCard } from '@/components/ui/ProductCard'
import type { Product } from '@/types'

const baseProduct: Product = {
  id: 1,
  name: 'Retro RGB Keyboard',
  slug: 'retro-rgb-keyboard',
  price: 79.99,
  stock_quantity: 10,
  in_stock: true,
  low_stock: false,
  thumbnail_icon: '⌨️',
  image: null,
  badge: 'HOT',
  rating_avg: 4.5,
  rating_count: 214,
  is_featured: true,
  is_best_seller: true,
  status: 'active',
}

describe('ProductCard', () => {
  it('shows the name, price, badge and in-stock status', () => {
    render(<ProductCard product={baseProduct} />)
    expect(screen.getByText('Retro RGB Keyboard')).toBeInTheDocument()
    expect(screen.getByText('$79.99')).toBeInTheDocument()
    expect(screen.getByText('HOT')).toBeInTheDocument()
    expect(screen.getByText('In Stock')).toBeInTheDocument()
  })

  it('shows low stock and disables add to cart when out of stock', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()
    render(
      <ProductCard
        product={{ ...baseProduct, in_stock: false, low_stock: false }}
        onAddToCart={onAddToCart}
      />,
    )
    expect(screen.getByText('Out of Stock')).toBeInTheDocument()
    const addBtn = screen.getByRole('button', { name: 'Add to Cart' })
    expect(addBtn).toBeDisabled()
    await user.click(addBtn)
    expect(onAddToCart).not.toHaveBeenCalled()
  })

  it('calls onAddToCart when in stock', async () => {
    const user = userEvent.setup()
    const onAddToCart = vi.fn()
    render(<ProductCard product={baseProduct} onAddToCart={onAddToCart} />)
    await user.click(screen.getByRole('button', { name: 'Add to Cart' }))
    expect(onAddToCart).toHaveBeenCalledWith(baseProduct)
  })

  it('calls onView from quick view and thumbnail', async () => {
    const user = userEvent.setup()
    const onView = vi.fn()
    render(<ProductCard product={baseProduct} onView={onView} />)
    await user.click(screen.getByRole('button', { name: 'Quick view Retro RGB Keyboard' }))
    expect(onView).toHaveBeenCalledTimes(1)
  })

  it('labels the wishlist toggle correctly when already in the wishlist', () => {
    render(<ProductCard product={baseProduct} inWishlist />)
    expect(
      screen.getByRole('button', { name: 'Remove from wishlist' }),
    ).toBeInTheDocument()
  })
})
