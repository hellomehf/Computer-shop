import { useState, type FormEvent } from 'react'
import api, { extractApiError } from '@/lib/api'
import type { User } from '@/types'
import { useAuth } from '@/contexts/AuthContext'
import { useWishlist } from '@/contexts/WishlistContext'
import { useCart } from '@/contexts/CartContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Window } from '@/components/ui/Window'
import { ButtonLink } from '@/components/ui/ButtonLink'

export function AccountDashboardPage() {
  const { user, refreshUser } = useAuth()
  const { count: wishlistCount } = useWishlist()
  const { itemsCount } = useCart()
  const [name, setName] = useState(user?.name ?? '')
  const [avatar, setAvatar] = useState(user?.avatar ?? '')
  const [saved, setSaved] = useState<string | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwMessage, setPwMessage] = useState<string | null>(null)
  const [pwError, setPwError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setSaved(null)
    setProfileError(null)
    try {
      const res = await api.patch<{ message: string; user: User }>('/account/profile', {
        name,
        avatar: avatar || null,
      })
      await refreshUser()
      setSaved(res.data.message)
    } catch (err) {
      setProfileError(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const changePassword = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setPwMessage(null)
    setPwError(null)
    try {
      const res = await api.patch<{ message: string }>('/account/password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      })
      setPwMessage(res.data.message)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      const apiError = extractApiError(err)
      const firstFieldError = apiError.errors
        ? Object.values(apiError.errors)[0]?.[0]
        : undefined
      setPwError(firstFieldError ?? apiError.message)
    } finally {
      setBusy(false)
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">C:\USERS\{user.name.toUpperCase()}</span>
        <h1 className="section-title">Dashboard</h1>
        <p className="section-sub mb-6">
          Welcome back, {user.name.split(' ')[0]}. Everything is where you left it.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="win">
          <div className="win-titlebar">
            <span>CART.EXE</span>
            <span className="win-dots" aria-hidden="true">
              <span className="win-dot">□</span>
            </span>
          </div>
          <div className="win-body">
            <div className="font-display text-2xl text-yellow">{itemsCount}</div>
            <div className="text-xs text-cream/60">items in cart</div>
          </div>
        </div>
        <div className="win">
          <div className="win-titlebar">
            <span>WISHLIST.EXE</span>
            <span className="win-dots" aria-hidden="true">
              <span className="win-dot">□</span>
            </span>
          </div>
          <div className="win-body">
            <div className="font-display text-2xl text-yellow">{wishlistCount}</div>
            <div className="text-xs text-cream/60">saved items</div>
          </div>
        </div>
        <div className="win">
          <div className="win-titlebar">
            <span>QUICK_LINK</span>
            <span className="win-dots" aria-hidden="true">
              <span className="win-dot">□</span>
            </span>
          </div>
          <div className="win-body flex flex-col gap-2">
            <ButtonLink to="/products" size="sm" variant="teal" className="justify-center">
              Continue Shopping
            </ButtonLink>
            <ButtonLink to="/account/orders" size="sm" variant="purple" className="justify-center">
              View Orders
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Window title="PROFILE.EXE" bodyClassName="p-4">
          <form onSubmit={saveProfile} className="flex flex-col gap-3">
            <Input
              id="profileName"
              label="DISPLAY NAME"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              id="profileEmail"
              label="EMAIL"
              value={user.email}
              disabled
              hint="Contact support to change your email."
            />
            <Input
              id="profileAvatar"
              label="AVATAR (EMOJI)"
              maxLength={20}
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="👾"
            />
            {saved && <p className="m-0 text-sm text-teal">✓ {saved}</p>}
            {profileError && <p className="m-0 text-sm text-orange">! {profileError}</p>}
            <Button type="submit" size="sm" disabled={busy} className="self-start">
              Save Changes
            </Button>
          </form>
        </Window>

        <Window title="PASSWORD.EXE" bodyClassName="p-4">
          <form onSubmit={changePassword} className="flex flex-col gap-3">
            <Input
              id="currentPassword"
              label="CURRENT PASSWORD"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              id="newPassword"
              label="NEW PASSWORD"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              id="confirmPassword"
              label="CONFIRM NEW PASSWORD"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {pwMessage && <p className="m-0 text-sm text-teal">✓ {pwMessage}</p>}
            {pwError && <p className="m-0 text-sm text-orange">! {pwError}</p>}
            <Button type="submit" size="sm" variant="teal" disabled={busy} className="self-start">
              Update Password
            </Button>
          </form>
        </Window>
      </div>
    </div>
  )
}
