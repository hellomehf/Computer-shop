import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { getCartToken } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Window } from '@/components/ui/Window'
import { Spinner } from '@/components/ui/Spinner'
import { extractApiError } from '@/lib/api'

export function LoginPage() {
  const { user, initialized, login } = useAuth()
  const { mergeGuestCart } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const from = (location.state as { from?: string } | null)?.from ?? '/account'

  if (initialized && user) {
    return <Navigate to={user.is_admin ? '/admin' : from} replace />
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const loggedIn = await login(email, password)
      if (getCartToken()) {
        try {
          await mergeGuestCart()
        } catch {
          // merging is best-effort
        }
      }
      navigate(loggedIn.is_admin ? '/admin' : from, { replace: true })
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="py-16">
      <div className="wrap flex justify-center">
        <Window title="LOGIN.EXE" className="w-full max-w-md" bodyClassName="p-5 pb-6">
          <h1 className="m-0 mb-1 font-display text-sm text-yellow">Welcome back</h1>
          <p className="mb-5 text-sm text-cream/60">
            Log in to continue. Your cart will merge with any guest items.
          </p>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Input
              id="loginEmail"
              label="EMAIL"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              id="loginPassword"
              label="PASSWORD"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="m-0 font-body text-sm text-orange">! {error}</p>}
            <Button type="submit" disabled={busy} className="w-full justify-center">
              {busy ? <Spinner className="h-4 w-4" /> : 'Log In'}
            </Button>
          </form>
          <p className="auth-helper mt-6">
            <Link to="/forgot-password">Forgot password?</Link>
          </p>
          <p className="auth-helper mt-2">
            No account?{' '}
            <Link to="/register" state={{ from }}>
              Create one
            </Link>
          </p>
        </Window>
      </div>
    </section>
  )
}
