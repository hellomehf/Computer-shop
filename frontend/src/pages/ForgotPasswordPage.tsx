import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Window } from '@/components/ui/Window'
import { Spinner } from '@/components/ui/Spinner'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="py-16">
      <div className="wrap flex justify-center">
        <Window
          title="PASSREC.SYS — Recover Password"
          className="w-full max-w-md"
          bodyClassName="p-5 pb-6"
        >
          <h1 className="m-0 mb-1 font-display text-sm text-yellow">
            Forgotten password?
          </h1>
          {sent ? (
            <>
              <p className="m-0 font-body text-sm text-teal">
                ✓ If an account exists for that address, a reset link is on its
                way.
              </p>
              <p className="auth-helper mt-6">
                <Link to="/login">← Back to login</Link>
              </p>
            </>
          ) : (
            <>
              <p className="mb-5 text-sm text-cream/60">
                Type your email and we'll send a reset link. Just like a lost
                dial-up password — but faster.
              </p>
              <form onSubmit={submit} className="flex flex-col gap-4">
                <Input
                  id="forgotEmail"
                  label="EMAIL"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {error && (
                  <p className="m-0 font-body text-sm text-orange">! {error}</p>
                )}
                <Button
                  type="submit"
                  disabled={busy}
                  className="w-full justify-center"
                >
                  {busy ? <Spinner className="h-4 w-4" /> : 'Send Reset Link'}
                </Button>
              </form>
              <p className="auth-helper mt-6">
                Just remembered it?{' '}
                <Link to="/login">Log in</Link>
              </p>
            </>
          )}
        </Window>
      </div>
    </section>
  )
}
