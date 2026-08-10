import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import api from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useUI } from '@/contexts/UIState'
import type { WishlistItem } from '@/types'
interface WishlistContextValue {
  ids: Set<number>
  items: WishlistItem[]
  count: number
  isWishlisted: (productId: number) => boolean
  toggle: (productId: number) => Promise<void>
  remove: (productId: number) => Promise<void>
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { pushToast } = useUI()
  const [items, setItems] = useState<WishlistItem[]>([])
  const [ids, setIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!user) {
      setItems([])
      setIds(new Set())
      return
    }

    let active = true
    api
      .get<WishlistItem[]>('/wishlist')
      .then((res) => {
        if (!active) return
        setItems(res.data)
        setIds(new Set(res.data.map((item) => item.product.id)))
      })
      .catch(() => {
        if (!active) return
        setItems([])
        setIds(new Set())
      })

    return () => {
      active = false
    }
  }, [user])

  const isWishlisted = useCallback((productId: number) => ids.has(productId), [ids])

  const remove = useCallback(async (productId: number) => {
    await api.delete(`/wishlist/${productId}`)
    setItems((prev) => prev.filter((item) => item.product.id !== productId))
    setIds((prev) => {
      const next = new Set(prev)
      next.delete(productId)
      return next
    })
  }, [])

  const toggle = useCallback(
    async (productId: number) => {
      if (isWishlisted(productId)) {
        await remove(productId)
        pushToast('Removed from wishlist.', 'info')
      } else {
        await api.post('/wishlist', { product_id: productId })
        setIds((prev) => new Set(prev).add(productId))
        pushToast('Added to wishlist.', 'success')
      }
    },
    [isWishlisted, remove, pushToast],
  )

  const value = useMemo(
    () => ({ ids, items, count: ids.size, isWishlisted, toggle, remove }),
    [ids, items, isWishlisted, toggle, remove],
  )

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  )
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
