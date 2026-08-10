import axios, { AxiosError } from 'axios'
import type { ApiError } from '@/types'

export const CART_TOKEN_KEY = 'pixeltech_cart_token'
export const TOKEN_KEY = 'pixeltech_token'

export function getCartToken(): string | null {
  return localStorage.getItem(CART_TOKEN_KEY)
}

export function setCartToken(token: string): void {
  localStorage.setItem(CART_TOKEN_KEY, token)
}

export function clearCartToken(): void {
  localStorage.removeItem(CART_TOKEN_KEY)
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

type UnauthorizedHandler = () => void

let unauthorizedHandler: UnauthorizedHandler | null = null

export function onUnauthorized(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const cartToken = getCartToken()
  if (cartToken) {
    config.headers.set('X-Cart-Token', cartToken)
  }

  const token = getToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401) {
      clearToken()
      unauthorizedHandler?.()
    }
    return Promise.reject(error)
  },
)

export function extractApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Partial<ApiError> | undefined
    return {
      message: data?.message || error.message || 'Something went wrong.',
      errors: data?.errors,
    }
  }
  if (error instanceof Error) {
    return { message: error.message }
  }
  return { message: 'Something went wrong.' }
}

export default api
