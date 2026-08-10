import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react'
import api, { extractApiError } from '@/lib/api'
import type { HomePayload } from '@/types'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Button } from '@/components/ui/Button'
import { CategoryCard } from '@/components/ui/CategoryCard'
import { PageLoader } from '@/components/ui/Spinner'
import { Window } from '@/components/ui/Window'
import { WiredProductCard } from '@/components/product/WiredProductCard'
import { Marquee } from '@/components/layout/Marquee'
import { PixelBagIcon, PixelFolderIcon } from '@/components/ui/PixelIcons'
import { useUI } from '@/contexts/UIState'

const WHY = [
  {
    title: 'Fast Shipping',
    file: 'SHIPPING.SYS',
    icon: '🚀',
    text: 'Out the door in 24 hours, tracked the whole way.',
  },
  {
    title: '2-Year Warranty',
    file: 'WARRANTY.SYS',
    icon: '🛡',
    text: 'Every device covered, no fine-print traps.',
  },
  {
    title: 'Secure Payment',
    file: 'PAYMENT.SYS',
    icon: '💳',
    text: 'Encrypted checkout, modern rails, retro style.',
  },
  {
    title: '24/7 Support',
    file: 'SUPPORT.SYS',
    icon: '🎧',
    text: 'A real human answers, day or night.',
  },
]

function Countdown() {
  const target = useMemo(() => {
    const now = new Date()
    const next = new Date(now)
    next.setHours(24, 0, 0, 0)
    return next.getTime()
  }, [])

  const [left, setLeft] = useState(() => Math.max(0, target - Date.now()))

  useEffect(() => {
    const id = window.setInterval(() => {
      setLeft(Math.max(0, target - Date.now()))
    }, 1000)
    return () => window.clearInterval(id)
  }, [target])

  const pad = (n: number) => String(n).padStart(2, '0')
  const hours = Math.floor(left / 3600000)
  const minutes = Math.floor((left % 3600000) / 60000)
  const seconds = Math.floor((left % 60000) / 1000)

  const boxes = [
    { label: 'HRS', value: pad(hours) },
    { label: 'MIN', value: pad(minutes) },
    { label: 'SEC', value: pad(seconds) },
  ]

  return (
    <div className="flex gap-2.5" role="timer" aria-label="Sale ends in">
      {boxes.map((box) => (
        <div
          key={box.label}
          className="min-w-[60px] border-2 border-cream bg-bg-dark p-2.5 text-center shadow-[3px_3px_0_0_#000]"
        >
          <div className="font-display text-xl text-yellow">{box.value}</div>
          <div className="mt-1 font-display text-[9px] text-teal">
            {box.label}
          </div>
        </div>
      ))}
    </div>
  )
}

function Hero() {
  const windows = [
    { title: 'KEYBOARD.EXE', top: '0%', left: '6%', width: 230, height: 110, icon: '⌨️', size: 56, delay: 0 },
    { title: 'MOUSE.EXE', top: '44%', left: '20%', width: 190, height: 90, icon: '🖱️', size: 44, delay: 0.4 },
    { title: 'HEADSET.EXE', top: '8%', right: '2%', width: 190, height: 90, icon: '🎧', size: 44, delay: 0.8 },
    { title: 'MONITOR.EXE', bottom: '0%', right: '12%', width: 210, height: 100, icon: '🖥️', size: 52, delay: 1.2 },
  ]

  return (
    <section className="relative overflow-hidden pb-10 pt-14">
      <div className="wrap grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="mb-5 inline-block border-2 border-bg-dark bg-yellow px-2.5 py-1.5 font-display text-[9px] text-bg-dark shadow-[3px_3px_0_0_#000]">
            ★ NEW ARRIVALS ONLINE ★
          </span>
          <h1 className="m-0 mb-5 text-[clamp(34px,6vw,64px)] text-cream [text-shadow:4px_4px_0_var(--orange),8px_8px_0_var(--bg-dark)]">
            RETRO TECH<span className="blinking-cursor" aria-hidden="true" />
          </h1>
          <p className="mb-8 max-w-[460px] text-[17px] leading-relaxed text-[#d8d2f2]">
            Premium computer accessories with old-school style. Built like it's
            1998. Performs like it's not.
          </p>
          <div className="mb-8 flex flex-wrap gap-4">
            <ButtonLink to="/products" variant="primary">
              <PixelBagIcon size={16} className="text-[#10002B]" />
              Shop Now
            </ButtonLink>
            <ButtonLink to="/products" variant="secondary">
              <PixelFolderIcon size={16} className="text-[#10002B]" />
              Explore Collection
            </ButtonLink>
          </div>
          <div className="flex flex-wrap gap-3.5 font-display text-[11px] text-teal">
            <span className="flex items-center gap-1.5">
              <span className="text-yellow">✓</span> Free Shipping
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-yellow">✓</span> 2-Year Warranty
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-yellow">✓</span> Secure Checkout
            </span>
          </div>
        </div>

        <div className="relative h-[420px] max-md:hidden" aria-hidden="true">
          <span className="absolute text-lg text-teal opacity-70" style={{ top: '6%', left: '10%' }}>
            ✦
          </span>
          <span className="absolute text-sm text-teal opacity-70" style={{ top: '80%', left: '6%' }}>
            ✧
          </span>
          <span className="absolute text-lg text-teal opacity-70" style={{ top: '12%', right: '4%' }}>
            🪐
          </span>
          <span className="absolute animate-sparkle text-base text-yellow" style={{ top: '30%', left: 0 }}>
            ✦
          </span>
          <span className="absolute animate-sparkle text-base text-yellow" style={{ bottom: '16%', right: '20%', animationDelay: '.6s' }}>
            ✧
          </span>
          {windows.map((win) => (
            <div
              key={win.title}
              className="absolute animate-floaty"
              style={
                {
                  top: win.top,
                  left: win.left,
                  right: win.right,
                  bottom: win.bottom,
                  width: win.width,
                  animationDelay: `${win.delay}s`,
                } as CSSProperties
              }
            >
              <div className="win">
                <div className="win-titlebar">
                  <span>{win.title}</span>
                  <span className="win-dots" aria-hidden="true">
                    <span className="win-dot">–</span>
                    <span className="win-dot">
                      <span className="win-dot-square" />
                    </span>
                    <span className="win-dot">×</span>
                  </span>
                </div>
                <div
                  className="win-body flex items-center justify-center"
                  style={{ height: win.height, fontSize: win.size }}
                >
                  {win.icon}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const { pushToast } = useUI()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      await api.post('/newsletter', { email })
      setStatus('done')
      setMessage('Welcome to the Pixel Club! Check your inbox.')
      setEmail('')
      pushToast('Subscribed! Welcome to the Pixel Club.')
    } catch (err) {
      setStatus('error')
      setMessage(extractApiError(err).message)
    }
  }

  return (
    <section id="newsletter" className="pb-16 pt-8">
      <div className="wrap">
        <Window title="SUBSCRIBE.EXE" className="newsletter-win">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <div className="flex items-center gap-4">
              <span className="animate-floaty text-[44px]" aria-hidden="true">
                📬
              </span>
              <div>
                <h3 className="m-0 mb-1.5 text-base text-cream">
                  Join Our Pixel Club
                </h3>
                <p className="m-0 text-[13px] text-[#c9c3ea]">
                  Restock alerts and flash-sale codes. No spam, we promise —
                  this isn't 1999 chain mail.
                </p>
              </div>
            </div>
            {status === 'done' ? (
              <p className="m-0 font-body text-sm text-teal">{message}</p>
            ) : (
              <form className="flex min-w-[260px] flex-1 flex-wrap gap-2.5" onSubmit={submit}>
                <label htmlFor="newsEmail" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="min-w-[200px] flex-1 border-2 border-cream bg-bg-dark px-3 py-3 font-body text-sm text-cream outline-none placeholder:text-cream/40 focus-visible:outline-3 focus-visible:outline-yellow"
                />
                <Button type="submit" disabled={status === 'loading'}>
                  Subscribe
                </Button>
              </form>
            )}
            {status === 'error' && (
              <p className="w-full m-0 font-body text-sm text-orange">! {message}</p>
            )}
          </div>
        </Window>
      </div>
    </section>
  )
}

export function HomePage() {
  const [payload, setPayload] = useState<HomePayload | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    api
      .get<HomePayload>('/home')
      .then((res) => {
        if (active) setPayload(res.data)
      })
      .catch((err) => {
        if (active) setError(extractApiError(err).message)
      })
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <div className="wrap py-20 text-center">
        <p className="font-display text-xs text-orange">! {error}</p>
        <p className="mt-4 font-body text-sm text-cream/70">
          Make sure the API is running at <code className="text-teal">127.0.0.1:8000</code>.
        </p>
      </div>
    )
  }

  if (!payload) {
    return <PageLoader label="BOOTING STORE.EXE…" />
  }

  return (
    <>
      <Hero />

      <section id="categories" className="pt-4">
        <div className="wrap">
          <span className="eyebrow">DIRECTORY LISTING</span>
          <h2 className="section-title">Browse by Category</h2>
          <p className="section-sub">
            Every category opens like its own little program. Double-click
            energy, single-click convenience.
          </p>
          <div className="grid-4">
            {payload.categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      <section id="accessories">
        <div className="wrap">
          <span className="eyebrow">TOP DOWNLOADS</span>
          <h2 className="section-title">Featured Products</h2>
          <p className="section-sub">
            Six applications currently running on every serious desk.
          </p>
          <div className="grid-3">
            {payload.featured.slice(0, 6).map((product) => (
              <WiredProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <span className="eyebrow">MOST DOWNLOADED</span>
          <h2 className="section-title">Best Sellers</h2>
          <p className="section-sub">
            Scroll right — like paging through an old CD-ROM catalog.
          </p>
          <div
            className="scroll-row flex flex-row gap-5 overflow-x-auto pb-5 pt-2"
            role="region"
            aria-label="Best sellers, scrollable"
          >
            {payload.best_sellers.map((product) => (
              <WiredProductCard
                key={product.id}
                product={product}
                className="min-w-[230px] max-w-[260px]"
              />
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <span className="eyebrow">NEW SOFTWARE</span>
          <h2 className="section-title">New Arrivals</h2>
          <p className="section-sub">
            Freshly installed, ready to run out of the box.
          </p>
          <div className="grid-3">
            {payload.new_arrivals.slice(0, 6).map((product) => (
              <WiredProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="pt-4">
        <div className="wrap">
          <span className="eyebrow">SYSTEM PROPERTIES</span>
          <h2 className="section-title">Why Choose Us</h2>
          <div className="grid-4">
            {WHY.map((item) => (
              <Window
                key={item.file}
                title={item.file}
                className="why-card text-center"
              >
                <div className="mb-3 text-[40px]" aria-hidden="true">
                  {item.icon}
                </div>
                <div className="text-[15px] font-bold text-cream">
                  {item.title}
                </div>
                <div className="mt-1.5 text-[13px] text-cream/70">
                  {item.text}
                </div>
              </Window>
            ))}
          </div>
        </div>
      </section>

      <section id="deals" style={{ padding: 0 }}>
        <Marquee
          items={[
            '🔥 FLASH SALE — UP TO 40% OFF',
            '🔥 FLASH SALE — UP TO 40% OFF',
            '🔥 FLASH SALE — UP TO 40% OFF',
          ]}
        />
        <div className="wrap py-9">
          <Window title="DEALS.EXE — Flash Sale" className="flash-window">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="mb-2 font-display text-lg text-yellow">
                  UP TO 40% OFF
                </div>
                <p className="m-0 max-w-[360px] text-[13px] text-[#c9c3ea]">
                  Selected keyboards, mice and headsets. Ends when the timer
                  hits zero — no extensions, just like dial-up.
                </p>
              </div>
              <Countdown />
              <ButtonLink to="/products" variant="primary">
                Shop the Sale
              </ButtonLink>
            </div>
          </Window>
        </div>
      </section>

      <section>
        <div className="wrap">
          <span className="eyebrow">GUESTBOOK.TXT</span>
          <h2 className="section-title">What Visitors Are Saying</h2>
          <p className="section-sub">
            Signed straight from the old-school guestbook.
          </p>
          <div className="grid-3">
            {payload.testimonials.map((review) => (
              <figure key={review.id} className="m-0">
                <div className="speech-bubble relative border-2 border-cream bg-win-face p-[18px] shadow-[5px_5px_0_0_#000]">
                  <blockquote className="m-0 text-[14px] leading-relaxed text-cream">
                    "{review.comment}"
                  </blockquote>
                </div>
                <figcaption className="mt-3.5 flex items-center gap-2.5">
                  <span className="flex h-[38px] w-[38px] items-center justify-center border-2 border-cream bg-purple text-base">
                    {review.user.avatar ?? '👾'}
                  </span>
                  <span>
                    <span className="block text-[13px] font-bold text-cream">
                      {review.user.name}
                    </span>
                    <span className="block text-[11px] text-yellow">
                      {'★'.repeat(review.rating)}
                      <span className="text-teal"> Verified Purchase</span>
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  )
}
