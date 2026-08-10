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
  extractApiError,
  getToken,
  setToken,
  clearToken,
  onUnauthorized,
} from '@/lib/api'
import type { ApiError, User } from '@/types'

interface AuthContextValue {
  user: User | null
  token: string | null
  initialized: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (name: string, email: string, password: string) => Promise<User>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  applyAuth: (user: User, token: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setTokenState] = useState<string | null>(() => getToken())
  const [initialized, setInitialized] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const stored = getToken()
    if (!stored) {
      setInitialized(true)
      return
    }

    api
      .get<{ user: User }>('/auth/user')
      .then((res) => setUser(res.data.user))
      .catch(() => {
        clearToken()
        setTokenState(null)
      })
      .finally(() => setInitialized(true))
  }, [])

  useEffect(() => {
    onUnauthorized(() => {
      setTokenState(null)
      setUser(null)
    })
    return () => onUnauthorized(null)
  }, [])

  const applyAuth = useCallback((nextUser: User, nextToken: string) => {
    setToken(nextToken)
    setTokenState(nextToken)
    setUser(nextUser)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<{ user: User; token: string }>('/auth/login', {
      email,
      password,
    })
    applyAuth(res.data.user, res.data.token)
    return res.data.user
  }, [applyAuth])

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.post<{ user: User; token: string }>(
        '/auth/register',
        { name, email, password, password_confirmation: password },
      )
      applyAuth(res.data.user, res.data.token)
      return res.data.user
    },
    [applyAuth],
  )

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // ignore network errors on logout
    }
    clearToken()
    setTokenState(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<{ user: User }>('/auth/user')
      setUser(res.data.user)
    } finally {
      setLoading(false)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      initialized,
      loading,
      login,
      register,
      logout,
      refreshUser,
      applyAuth,
    }),
    [user, token, initialized, loading, login, register, logout, refreshUser, applyAuth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function errorMessage(error: unknown): ApiError {
  return extractApiError(error)
}
