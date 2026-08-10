import { useNavigate } from 'react-router-dom'
import type { Product } from '@/types'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useUI } from '@/contexts/UIState'
import { useWishlist } from '@/contexts/WishlistContext'
import { ProductCard } from '@/components/ui/ProductCard'
import { extractApiError } from '@/lib/api'

export function WiredProductCard({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addItem } = useCart()
  const { openCart, pushToast, openAuthPrompt } = useUI()
  const { isWishlisted, toggle } = useWishlist()

  const handleAdd = async (p: Product) => {
    try {
      await addItem(p.id, 1)
      pushToast(`${p.name} added to cart.`)
      openCart()
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    }
  }

  const handleWishlist = async (p: Product) => {
    if (!user) {
      openAuthPrompt()
      return
    }
    try {
      await toggle(p.id)
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    }
  }

  return (
    <ProductCard
      product={product}
      inWishlist={isWishlisted(product.id)}
      onAddToCart={handleAdd}
      onToggleWishlist={handleWishlist}
      onView={(p) => navigate(`/products/${p.slug}`)}
      className={className}
    />
  )
}
