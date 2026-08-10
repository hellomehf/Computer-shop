import { Link } from 'react-router-dom'

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/products' },
  { label: 'Categories', to: '/products' },
]

const SUPPORT_LINKS = [
  { label: 'Shipping Info', to: '/' },
  { label: 'Returns', to: '/' },
  { label: 'Warranty', to: '/' },
  { label: 'Contact Us', to: '/#newsletter' },
]

const PAYMENTS = ['💳 Stripe', '🅿️ PayPal', '🍎 Apple Pay', '🇬 Google Pay']

export function Footer() {
  return (
    <footer className="border-t-[3px] border-cream bg-bg-dark pt-12">
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="mb-8 grid grid-cols-2 gap-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <div className="logo mb-3 flex items-center gap-2.5 font-display text-base text-yellow">
              <span className="logo-badge flex h-[34px] w-[34px] items-center justify-center border-2 border-cream bg-orange text-base shadow-[3px_3px_0_0_#000]">
                🖥
              </span>
              PixelTech
            </div>
            <p className="max-w-[280px] text-[13px] text-[#c9c3ea]">
              Modern accessories. Classic internet. Handpicked gear for people
              who miss the sound of a modem and the feel of a good click.
            </p>
            <div className="social-row mt-3.5 flex gap-2.5">
              <span
                className="flex h-[34px] w-[34px] items-center justify-center border-2 border-cream bg-win-face-2 text-[15px] shadow-[2px_2px_0_0_#000]"
                aria-label="Twitter"
              >
                🐦
              </span>
              <span
                className="flex h-[34px] w-[34px] items-center justify-center border-2 border-cream bg-win-face-2 text-[15px] shadow-[2px_2px_0_0_#000]"
                aria-label="Instagram"
              >
                📸
              </span>
              <span
                className="flex h-[34px] w-[34px] items-center justify-center border-2 border-cream bg-win-face-2 text-[15px] shadow-[2px_2px_0_0_#000]"
                aria-label="Discord"
              >
                💬
              </span>
            </div>
          </div>
          <div>
            <div className="footer-title mb-3.5 font-display text-[10px] text-yellow">
              QUICK LINKS
            </div>
            <ul className="footer-links m-0 flex list-none flex-col gap-2 p-0">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-[13px] text-[#c9c3ea] hover:text-teal">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="footer-title mb-3.5 font-display text-[10px] text-yellow">
              SUPPORT
            </div>
            <ul className="footer-links m-0 flex list-none flex-col gap-2 p-0">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-[13px] text-[#c9c3ea] hover:text-teal">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="footer-title mb-3.5 font-display text-[10px] text-yellow">
              PAYMENT
            </div>
            <ul className="footer-links m-0 flex list-none flex-col gap-2 p-0">
              {PAYMENTS.map((p) => (
                <li key={p} className="text-[13px] text-[#c9c3ea]">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="badges-row flex flex-wrap gap-3.5 border-t-2 border-border py-5">
          {['✓ BEST VIEWED ON ANY BROWSER', '✓ PIXEL PERFECT', '✓ SECURE CHECKOUT', '✓ FREE SHIPPING'].map(
            (badge) => (
              <span
                key={badge}
                className="border-2 border-cream bg-win-face-2 px-2 py-1.5 font-display text-[10px] text-teal"
              >
                {badge}
              </span>
            ),
          )}
        </div>
        <div className="border-t-2 border-border py-4 text-center text-xs text-[#8f89b5]">
          © 1998–2026 PixelTech. All rights reserved. Best experienced at 800×600.
        </div>
      </div>
    </footer>
  )
}
