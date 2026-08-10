import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'

const { get, post, unauthorizedHandlerRef } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  unauthorizedHandlerRef: { current: null as (() => void) | null },
}))

vi.mock('@/lib/api', () => ({
  default: {
    get: (...args: unknown[]) => get(...args),
    post: (...args: unknown[]) => post(...args),
  },
  getToken: () => localStorage.getItem('pixeltech_token'),
  setToken: (token: string) => localStorage.setItem('pixeltech_token', token),
  clearToken: () => localStorage.removeItem('pixeltech_token'),
  onUnauthorized: (handler: (() => void) | null) => {
    unauthorizedHandlerRef.current = handler
  },
}))

function Probe() {
  const { user, initialized } = useAuth()
  if (!initialized) return <span>loading</span>
  return <span>{user ? `user:${user.name}` : 'logged-out'}</span>
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
    get.mockReset()
    post.mockReset()
    unauthorizedHandlerRef.current = null
  })

  it('restores the user from a stored token', async () => {
    localStorage.setItem('pixeltech_token', 'valid-token')
    get.mockResolvedValue({ data: { user: { id: 1, name: 'Pixel Admin', is_admin: true } } })

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('user:Pixel Admin')).toBeInTheDocument()
  })

  it('logs out when /auth/user rejects', async () => {
    localStorage.setItem('pixeltech_token', 'stale-token')
    get.mockRejectedValue({ message: 'Unauthenticated.' })

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('logged-out')).toBeInTheDocument()
    expect(localStorage.getItem('pixeltech_token')).toBeNull()
  })

  it('clears the user when any API call returns 401', async () => {
    localStorage.setItem('pixeltech_token', 'valid-token')
    get.mockResolvedValue({ data: { user: { id: 1, name: 'Pixel Admin', is_admin: true } } })

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    await screen.findByText('user:Pixel Admin')

    unauthorizedHandlerRef.current?.()

    await waitFor(() => expect(screen.getByText('logged-out')).toBeInTheDocument())
  })
})
