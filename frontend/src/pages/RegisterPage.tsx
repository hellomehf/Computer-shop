import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { getCartToken, extractApiError } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Window } from '@/components/ui/Window'
import { Spinner } from '@/components/ui/Spinner'

export function RegisterPage() {
  const { user, initialized, register } = useAuth()
  const { mergeGuestCart } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const from = (location.state as { from?: string } | null)?.from ?? '/account'

  if (initialized && user) {
    return <Navigate to={user.is_admin ? '/admin' : from} replace />
  }

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const newUser = await register(form.name, form.email, form.password)
      if (getCartToken()) {
        try {
          await mergeGuestCart()
        } catch {
          // best-effort
        }
      }
      navigate(newUser.is_admin ? '/admin' : from, { replace: true })
    } catch (err) {
      const apiError = extractApiError(err)
      const firstFieldError = apiError.errors
        ? Object.values(apiError.errors)[0]?.[0]
        : undefined
      setError(firstFieldError ?? apiError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="py-16">
      <div className="wrap flex justify-center">
        <Window title="SETUP.EXE — New Account" className="w-full max-w-md" bodyClassName="p-5">
          <h1 className="m-0 mb-1 font-display text-sm text-yellow">Create account</h1>
          <p className="mb-5 text-sm text-cream/60">
            Took two minutes to sign up back in 1998. We kept it that way.
          </p>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Input
              id="regName"
              label="FULL NAME"
              required
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
            />
            <Input
              id="regEmail"
              label="EMAIL"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => set('email')(e.target.value)}
            />
            <Input
              id="regPassword"
              label="PASSWORD"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => set('password')(e.target.value)}
            />
            <Input
              id="regPasswordConfirm"
              label="CONFIRM PASSWORD"
              type="password"
              autoComplete="new-password"
              required
              value={form.password_confirmation}
              onChange={(e) => set('password_confirmation')(e.target.value)}
            />
            {error && <p className="m-0 font-body text-sm text-orange">! {error}</p>}
            <Button type="submit" disabled={busy} className="w-full justify-center">
              {busy ? <Spinner className="h-4 w-4" /> : 'Create Account'}
            </Button>
          </form>
          <p className="auth-helper mt-6">
            Already registered?{' '}
            <Link to="/login" state={{ from }}>
              Log in
            </Link>
          </p>
        </Window>
      </div>
    </section>
  )
}
