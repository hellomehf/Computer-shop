import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import api, {
  getCartToken,
  setCartToken,
  clearCartToken,
} from '@/lib/api'
import type { Cart } from '@/types'

interface CartContextValue {
  cart: Cart | null
  initialized: boolean
  loading: boolean
  itemsCount: number
  subtotal: number
  shipping: number
  total: number
  refresh: () => Promise<void>
  addItem: (productId: number, quantity?: number) => Promise<void>
  updateItem: (itemId: number, quantity: number) => Promise<void>
  removeItem: (itemId: number) => Promise<void>
  clearCart: () => Promise<void>
  mergeGuestCart: () => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [initialized, setInitialized] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true

    if (!getCartToken()) {
      setInitialized(true)
      return
    }

    api
      .get<{ data: Cart }>('/cart')
      .then((res) => {
        if (!active) return
        if (res.data.data.token) setCartToken(res.data.data.token)
        setCart(res.data.data)
      })
      .catch(() => {
        if (!active) return
        setCart(null)
        clearCartToken()
      })
      .finally(() => {
        if (active) setInitialized(true)
      })

    return () => {
      active = false
    }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<{ data: Cart }>('/cart')
      if (res.data.data.token) setCartToken(res.data.data.token)
      setCart(res.data.data)
    } finally {
      setLoading(false)
    }
  }, [])

  const addItem = useCallback(async (productId: number, quantity = 1) => {
    const res = await api.post<{ data: Cart }>('/cart/items', {
      product_id: productId,
      quantity,
    })
    if (res.data.data.token) setCartToken(res.data.data.token)
    setCart(res.data.data)
  }, [])

  const updateItem = useCallback(async (itemId: number, quantity: number) => {
    const res = await api.patch<{ data: Cart }>(`/cart/items/${itemId}`, { quantity })
    setCart(res.data.data)
  }, [])

  const removeItem = useCallback(async (itemId: number) => {
    const res = await api.delete<{ data: Cart }>(`/cart/items/${itemId}`)
    setCart(res.data.data)
  }, [])

  const clearCart = useCallback(async () => {
    await api.delete('/cart')
    setCart(null)
    clearCartToken()
  }, [])

  const mergeGuestCart = useCallback(async () => {
    const guestToken = getCartToken()
    if (!guestToken) return
    const res = await api.post<{ data: Cart }>('/cart/merge', {
      session_token: guestToken,
    })
    clearCartToken()
    setCart(res.data.data)
  }, [])

  const value = useMemo(() => {
    const itemsCount = cart?.items_count ?? 0
    const subtotal = cart?.subtotal ?? 0
    const shipping = cart && itemsCount > 0 ? cart.shipping : 0
    return {
      cart,
      initialized,
      loading,
      itemsCount,
      subtotal,
      shipping,
      total: subtotal + shipping,
      refresh,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      mergeGuestCart,
    }
  }, [
    cart,
    initialized,
    loading,
    refresh,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    mergeGuestCart,
  ])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
