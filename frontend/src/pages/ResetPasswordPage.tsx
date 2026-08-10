import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Window } from '@/components/ui/Window'
import { Spinner } from '@/components/ui/Spinner'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const token = searchParams.get('token') ?? ''

  const [form, setForm] = useState({
    email,
    token,
    password: '',
    password_confirmation: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.post('/auth/reset-password', {
        email: form.email,
        token: form.token,
        password: form.password,
        password_confirmation: form.password_confirmation,
      })
      setDone(true)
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
        <Window
          title="RESETPASS.EXE — New Password"
          className="w-full max-w-md"
          bodyClassName="p-5 pb-6"
        >
          <h1 className="m-0 mb-1 font-display text-sm text-yellow">
            Set a new password
          </h1>
          {done ? (
            <>
              <p className="m-0 font-body text-sm text-teal">
                ✓ Password updated. Old credentials are now history.
              </p>
              <p className="auth-helper mt-6">
                <Link to="/login">← Back to login</Link>
              </p>
            </>
          ) : (
            <>
              <p className="mb-5 text-sm text-cream/60">
                Choose something you'll remember in 2026 — but don't make it
                "password".
              </p>
              <form onSubmit={submit} className="flex flex-col gap-4">
                <Input
                  id="resetEmail"
                  label="EMAIL"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => set('email')(e.target.value)}
                />
                <Input
                  id="resetPassword"
                  label="NEW PASSWORD"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => set('password')(e.target.value)}
                />
                <Input
                  id="resetPasswordConfirm"
                  label="CONFIRM NEW PASSWORD"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={form.password_confirmation}
                  onChange={(e) => set('password_confirmation')(e.target.value)}
                />
                {error && (
                  <p className="m-0 font-body text-sm text-orange">! {error}</p>
                )}
                <Button
                  type="submit"
                  disabled={busy}
                  className="w-full justify-center"
                >
                  {busy ? <Spinner className="h-4 w-4" /> : 'Reset Password'}
                </Button>
              </form>
              <p className="auth-helper mt-6">
                <Link to="/login">← Back to login</Link>
              </p>
            </>
          )}
        </Window>
      </div>
    </section>
  )
}
