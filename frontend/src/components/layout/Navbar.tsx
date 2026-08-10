import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useUI } from '@/contexts/UIState'
import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { PixelMenuIcon, PixelMonitorIcon } from '@/components/ui/PixelIcons'
import { cn } from '@/lib/cn'

const MENU_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/products' },
  { label: 'Categories', to: '/products' },
  { label: 'Contact', to: '/#newsletter' },
]

export function Navbar() {
  const { user } = useAuth()
  const { itemsCount } = useCart()
  const { openCart } = useUI()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!searchOpen) return
    searchInputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [searchOpen])

  const submitSearch = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    setSearchOpen(false)
    setQuery('')
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products')
  }

  return (
    <header className="nav-wrap sticky top-0 z-[500] bg-bg-dark">
      <div className="flex items-center justify-between bg-[linear-gradient(90deg,var(--purple),var(--orange))] px-4 py-1.5 font-display text-[8px] text-cream">
        <span className="[text-shadow:1px_1px_0_#000]">C:\PIXELTECH\STORE.EXE</span>
        <span aria-hidden="true">[ − ] [ □ ] [ X ]</span>
      </div>
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-5 px-5 py-3">
        <Link
          to="/"
          className="logo flex items-center gap-2.5 font-display text-base text-yellow"
          aria-label="PixelTech home"
        >
          <span className="logo-badge flex h-[34px] w-[34px] items-center justify-center border-2 border-cream bg-orange shadow-[3px_3px_0_0_#000]">
            <PixelMonitorIcon size={22} className="text-bg-dark" />
          </span>
          PixelTech
        </Link>

        <Button
          size="icon"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="mainMenu"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <PixelMenuIcon size={16} className="text-cream" />
        </Button>

        <ul
          id="mainMenu"
          className={cn(
            'menu m-0 flex list-none flex-wrap items-center gap-1 p-0',
            'w-full flex-col gap-2 md:order-3 md:w-auto md:flex-row md:gap-1',
            menuOpen ? 'flex' : 'hidden md:flex',
          )}
        >
          {MENU_LINKS.map((link) => (
            <li key={link.label} className="m-0">
              <Link
                to={link.to}
                className="inline-block border-2 border-transparent px-3 py-2 font-body text-[13px] font-semibold hover:border-cream hover:bg-win-face-2"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="nav-actions flex items-center gap-2">
          <Button
            size="icon"
            className="nav-action"
            aria-label="Search"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <span className="flex h-7 w-7 items-center justify-center text-[26px] leading-none" aria-hidden="true">🔍</span>
          </Button>
          <ButtonLink
            size="icon"
            className="nav-action"
            to={user ? '/account/wishlist' : '/login'}
            aria-label={user ? 'Open wishlist' : 'Wishlist requires login'}
          >
            <span className="flex h-7 w-7 items-center justify-center text-[30px] leading-none" aria-hidden="true">♥</span>
          </ButtonLink>
          <Button
            size="icon"
            className="nav-action relative"
            aria-label={`Open cart, ${itemsCount} items`}
            onClick={openCart}
          >
            <span className="flex h-7 w-7 items-center justify-center text-[26px] leading-none" aria-hidden="true">🛒</span>
            {itemsCount > 0 && (
              <span
                className="absolute -right-[10px] -top-[10px] flex h-[18px] w-[18px] items-center justify-center border-2 border-bg-dark bg-orange font-body text-[10px] font-extrabold text-black shadow-[2px_2px_0_0_#000]"
                aria-hidden="true"
              >
                {itemsCount > 99 ? '99+' : itemsCount}
              </span>
            )}
          </Button>
          <ButtonLink
            size="icon"
            className="nav-action"
            to={user ? (user.is_admin ? '/admin' : '/account') : '/login'}
            aria-label={user ? 'Account' : 'Login'}
          >
            <span className="flex h-7 w-7 items-center justify-center text-[26px] leading-none" aria-hidden="true">👤</span>
          </ButtonLink>
        </div>
      </div>

      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
          searchOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
        aria-hidden={!searchOpen}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t-2 border-border bg-win-face">
            <form
              onSubmit={submitSearch}
              className="mx-auto flex max-w-[1240px] items-center gap-2 px-5 py-3"
              role="search"
            >
              <label htmlFor="siteSearch" className="sr-only">
                Search products
              </label>
              <input
                id="siteSearch"
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the catalog…"
                tabIndex={searchOpen ? 0 : -1}
                className="min-w-0 flex-1 border-2 border-cream bg-bg-dark px-3 py-2 font-body text-sm text-cream outline-none placeholder:text-cream/40 focus:border-yellow"
              />
              <Button type="submit" size="sm" tabIndex={searchOpen ? 0 : -1}>
                Search
              </Button>
            </form>
          </div>
        </div>
      </div>
    </header>
  )
}
