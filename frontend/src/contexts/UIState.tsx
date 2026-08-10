import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export interface Toast {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
}

interface UIStateValue {
  cartOpen: boolean
  openCart: () => void
  closeCart: () => void
  authPromptOpen: boolean
  openAuthPrompt: () => void
  closeAuthPrompt: () => void
  toasts: Toast[]
  pushToast: (message: string, type?: Toast['type']) => void
  dismissToast: (id: number) => void
}

const UIStateContext = createContext<UIStateValue | null>(null)

export function UIStateProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false)
  const [authPromptOpen, setAuthPromptOpen] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const idRef = useRef(0)

  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])

  const openAuthPrompt = useCallback(() => setAuthPromptOpen(true), [])
  const closeAuthPrompt = useCallback(() => setAuthPromptOpen(false), [])

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback(
    (message: string, type: Toast['type'] = 'success') => {
      const id = ++idRef.current
      setToasts((prev) => [...prev, { id, message, type }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3200)
    },
    [],
  )

  const value = useMemo(
    () => ({
      cartOpen,
      openCart,
      closeCart,
      authPromptOpen,
      openAuthPrompt,
      closeAuthPrompt,
      toasts,
      pushToast,
      dismissToast,
    }),
    [cartOpen, openCart, closeCart, authPromptOpen, openAuthPrompt, closeAuthPrompt, toasts, pushToast, dismissToast],
  )

  return (
    <UIStateContext.Provider value={value}>{children}</UIStateContext.Provider>
  )
}

export function useUI(): UIStateValue {
  const ctx = useContext(UIStateContext)
  if (!ctx) throw new Error('useUI must be used within UIStateProvider')
  return ctx
}
