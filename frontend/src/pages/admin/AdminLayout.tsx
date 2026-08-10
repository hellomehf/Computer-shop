import { NavLink, Navigate, Outlet, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { PixelGearIcon } from '@/components/ui/PixelGearIcon'
import { cn } from '@/lib/cn'

const LINKS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/customers', label: 'Customers' },
]

export function AdminLayout() {
  const { user, initialized, logout } = useAuth()

  if (initialized && !user) {
    return <Navigate to="/login" replace />
  }

  if (initialized && user && !user.is_admin) {
    return <Navigate to="/" replace />
  }

  if (!user) return null

  return (
    <div className="min-h-screen">
      <div className="crt-overlay" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />

      <div className="flex items-center justify-between bg-[linear-gradient(90deg,var(--purple),var(--orange))] px-4 py-1.5 font-display text-[8px] text-cream">
        <span className="[text-shadow:1px_1px_0_#000]">C:\PIXELTECH\ADMIN.EXE — ELEVATED</span>
        <Link to="/" className="[text-shadow:1px_1px_0_#000] hover:text-yellow">
          ← BACK TO STORE
        </Link>
      </div>

      <div className="mx-auto grid max-w-[1240px] gap-6 p-5 md:grid-cols-[200px_1fr]">
        <aside className="md:sticky md:top-5 md:self-start">
          <div className="win">
            <div className="win-titlebar">
              <span>CONTROL.EXE</span>
              <span className="win-dots" aria-hidden="true">
                <span className="win-dot">
                  <PixelGearIcon />
                </span>
              </span>
            </div>
            <div className="win-body p-3">
              <div className="mb-3 border-b-2 border-border pb-3 text-center">
                <div className="text-[13px] font-bold text-cream">{user.name}</div>
                <div className="font-display text-[8px] text-yellow">
                  ADMIN ACCESS GRANTED
                </div>
              </div>
              <nav className="flex flex-col gap-1" aria-label="Admin navigation">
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
              </nav>
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 w-full justify-center text-orange"
                onClick={async () => {
                  await logout()
                  window.location.assign('/')
                }}
              >
                ⏻ Log Out
              </Button>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
