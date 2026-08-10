import { Link, NavLink, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

const LINKS = [
  { to: '/account', label: 'Dashboard', end: true },
  { to: '/account/orders', label: 'Orders' },
  { to: '/account/addresses', label: 'Addresses' },
  { to: '/account/wishlist', label: 'Wishlist' },
]

export function AccountLayout() {
  const { user, initialized, logout } = useAuth()

  if (initialized && !user) {
    return <Navigate to="/login" replace />
  }

  if (!user) {
    return null
  }

  const handleLogout = async () => {
    await logout()
    window.location.assign('/')
  }

  return (
    <section className="py-12">
      <div className="wrap grid gap-8 md:grid-cols-[240px_1fr]">
        <aside className="space-y-4 md:sticky md:top-24 md:self-start">
          <div className="win">
            <div className="win-titlebar">
              <span>USER.EXE</span>
              <span className="win-dots" aria-hidden="true">
                <span className="win-dot">□</span>
              </span>
            </div>
            <div className="win-body flex flex-col items-center gap-2 p-4 text-center">
              <span className="flex h-14 w-14 items-center justify-center border-2 border-cream bg-purple text-2xl">
                {user.avatar ?? '👤'}
              </span>
              <div className="font-bold text-cream">{user.name}</div>
              <div className="text-xs text-teal">{user.email}</div>
              <div className="font-display text-[8px] text-yellow">
                ROLE: {user.role.toUpperCase()}
              </div>
              {user.is_admin && (
                <Link
                  to="/admin"
                  className="mt-1 border-2 border-yellow px-2 py-1 font-display text-[8px] text-yellow hover:bg-yellow hover:text-bg-dark"
                >
                  OPEN ADMIN.EXE
                </Link>
              )}
            </div>
          </div>

          <nav className="win" aria-label="Account navigation">
            <div className="win-titlebar">
              <span>NAVIGATOR.DIR</span>
              <span className="win-dots" aria-hidden="true">
                <span className="win-dot">□</span>
              </span>
            </div>
            <div className="win-body flex flex-col gap-1 p-3">
              {LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'border-2 px-3 py-2 font-body text-[13px] font-semibold',
                      isActive
                        ? 'border-cream bg-win-face-2 text-cream'
                        : 'border-transparent text-[#c9c3ea] hover:border-cream',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 w-full justify-center text-orange"
                onClick={handleLogout}
              >
                ⏻ Log Out
              </Button>
            </div>
          </nav>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </section>
  )
}
