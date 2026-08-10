import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import type { Address, Coupon, Order, ResourceCollection } from '@/types'
import { formatCurrency } from '@/lib/format'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useUI } from '@/contexts/UIState'
import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Input, Select } from '@/components/ui/Input'
import { Spinner } from '@/components/ui/Spinner'
import { Window } from '@/components/ui/Window'
import { cn } from '@/lib/cn'
import { productDisplayEmoji } from '@/lib/productVisual'

const COUNTRIES = ['US', 'CA', 'UK', 'DE', 'FR', 'AU', 'JP', 'BR', 'MX', 'ES', 'IT', 'NL']

export function CheckoutPage() {
  const { user, initialized } = useAuth()
  const { cart, initialized: cartInitialized, refresh } = useCart()
  const { pushToast } = useUI()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [addresses, setAddresses] = useState<Address[]>([])
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')
  const [couponCode, setCouponCode] = useState('')
  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [couponBusy, setCouponBusy] = useState(false)
  const [saveAddress, setSaveAddress] = useState(false)
  const [sameAsShipping] = useState(true)

  const [form, setForm] = useState({
    line1: '',
    line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'US',
    label: 'Home',
  })

  useEffect(() => {
    if (!user) return
    api
      .get<ResourceCollection<Address>>('/account/addresses')
      .then((res) => {
        setAddresses(res.data.data)
        const def = res.data.data.find((a) => a.is_default) ?? res.data.data[0]
        if (def) {
          setForm({
            line1: def.line1,
            line2: def.line2 ?? '',
            city: def.city,
            state: def.state,
            postal_code: def.postal_code,
            country: def.country,
            label: def.label,
          })
        }
      })
      .catch(() => {})
  }, [user])

  const discount = useMemo(() => {
    if (!coupon) return 0
    return coupon.discount_type === 'percent'
      ? (cart?.subtotal ?? 0) * (coupon.discount_value / 100)
      : coupon.discount_value
  }, [coupon, cart])

  const expressCost = 12.99
  const standardCost =
    (cart?.subtotal ?? 0) - discount >= 75 ? 0 : 4.99
  const shippingCost = shippingMethod === 'express' ? expressCost : standardCost
  const taxable = Math.max(0, (cart?.subtotal ?? 0) - discount)
  const tax = taxable * 0.08
  const total = taxable + shippingCost + tax

  if (initialized && !user) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname }} />
    )
  }

  if (!cartInitialized) {
    return (
      <section className="py-20">
        <div className="wrap flex justify-center">
          <Spinner className="h-8 w-8" />
        </div>
      </section>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <section className="py-20">
        <div className="wrap max-w-xl text-center">
          <span className="mb-4 block text-5xl" aria-hidden="true">
            🛒
          </span>
          <h1 className="section-title">Nothing to check out</h1>
          <p className="section-sub mx-auto mb-6">
            Your cart is empty. Add a few programs first.
          </p>
          <ButtonLink to="/products" variant="primary">
            Browse Catalog
          </ButtonLink>
        </div>
      </section>
    )
  }

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponBusy(true)
    setCouponError(null)
    try {
      const res = await api.get<{ valid: boolean; coupon: Coupon }>(
        `/coupons/${encodeURIComponent(couponCode.trim())}`,
      )
      setCoupon(res.data.coupon)
      pushToast(`Coupon ${res.data.coupon.code} applied!`)
    } catch (err) {
      setCoupon(null)
      setCouponError(extractApiError(err).message)
    } finally {
      setCouponBusy(false)
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await api.post<{ message: string; order: Order }>('/checkout', {
        shipping_address: {
          line1: form.line1,
          line2: form.line2 || undefined,
          city: form.city,
          state: form.state || undefined,
          postal_code: form.postal_code,
          country: form.country,
        },
        billing_same_as_shipping: sameAsShipping,
        billing_address: sameAsShipping
          ? undefined
          : {
              line1: form.line1,
              line2: form.line2 || undefined,
              city: form.city,
              state: form.state || undefined,
              postal_code: form.postal_code,
              country: form.country,
            },
        shipping_method: shippingMethod,
        payment_method: 'card',
        payment_token: 'pm_mock_card_token',
        coupon_code: coupon?.code || undefined,
        save_address: saveAddress || undefined,
      })
      pushToast(res.data.message)
      await refresh()
      navigate(`/account/orders/${res.data.order.order_number}`)
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <section className="py-12">
      <div className="wrap">
        <span className="eyebrow">SECURE CHECKOUT</span>
        <h1 className="section-title">Checkout</h1>

        <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <Window title="SHIPPING.EXE" bodyClassName="p-4">
              {addresses.length > 0 && (
                <div className="mb-4">
                  <Select
                    label="SAVED ADDRESSES"
                    value=""
                    onChange={(e) => {
                      const addr = addresses.find((a) => a.id === Number(e.target.value))
                      if (addr) {
                        setForm({
                          line1: addr.line1,
                          line2: addr.line2 ?? '',
                          city: addr.city,
                          state: addr.state,
                          postal_code: addr.postal_code,
                          country: addr.country,
                          label: addr.label,
                        })
                      }
                    }}
                  >
                    <option value="" disabled>
                      — select a saved address —
                    </option>
                    {addresses.map((addr) => (
                      <option key={addr.id} value={addr.id}>
                        {addr.label}: {addr.line1}, {addr.city}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input
                    id="addrLine1"
                    label="ADDRESS LINE 1"
                    required
                    value={form.line1}
                    onChange={(e) => set('line1')(e.target.value)}
                    placeholder="123 Pixel Drive"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    id="addrLine2"
                    label="ADDRESS LINE 2 (OPTIONAL)"
                    value={form.line2}
                    onChange={(e) => set('line2')(e.target.value)}
                  />
                </div>
                <Input
                  id="addrCity"
                  label="CITY"
                  required
                  value={form.city}
                  onChange={(e) => set('city')(e.target.value)}
                />
                <Input
                  id="addrState"
                  label="STATE / PROVINCE"
                  value={form.state}
                  onChange={(e) => set('state')(e.target.value)}
                />
                <Input
                  id="addrPostal"
                  label="POSTAL CODE"
                  required
                  value={form.postal_code}
                  onChange={(e) => set('postal_code')(e.target.value)}
                />
                <Select
                  id="addrCountry"
                  label="COUNTRY"
                  value={form.country}
                  onChange={(e) => set('country')(e.target.value)}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <label className="mt-4 flex cursor-pointer items-center gap-2 font-body text-sm text-cream">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 accent-orange"
                />
                Save this address to my account
              </label>
            </Window>

            <Window title="DELIVERY.EXE" bodyClassName="p-4">
              <div className="flex flex-col gap-3">
                {(
                  [
                    { id: 'standard', label: 'Standard Delivery', cost: standardCost, note: '4-6 business days' },
                    { id: 'express', label: 'Express Delivery', cost: expressCost, note: '1-2 business days' },
                  ] as const
                ).map((opt) => (
                  <label
                    key={opt.id}
                    className={cn(
                      'flex cursor-pointer items-center justify-between border-2 p-3 font-body',
                      shippingMethod === opt.id
                        ? 'border-yellow bg-win-face-2'
                        : 'border-border bg-bg-dark',
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping_method"
                        checked={shippingMethod === opt.id}
                        onChange={() => setShippingMethod(opt.id)}
                        className="h-4 w-4 accent-orange"
                      />
                      <span>
                        <span className="block text-[14px] font-bold text-cream">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-cream/60">{opt.note}</span>
                      </span>
                    </span>
                    <span className="font-display text-sm text-yellow">
                      {opt.cost === 0 ? 'FREE' : formatCurrency(opt.cost)}
                    </span>
                  </label>
                ))}
              </div>
            </Window>

            <Window title="PAYMENT.EXE" bodyClassName="p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input
                    id="cardNumber"
                    label="CARD NUMBER"
                    inputMode="numeric"
                    placeholder="4242 4242 4242 4242"
                    value="4242 4242 4242 4242"
                    disabled
                  />
                </div>
                <Input id="cardExp" label="EXPIRY" placeholder="08 / 28" value="08 / 28" disabled />
                <Input id="cardCvc" label="CVC" inputMode="numeric" placeholder="424" value="424" disabled />
              </div>
              <p className="m-0 mt-3 font-body text-xs text-cream/50">
                Demo store — no real card is charged. The payment rails are mocked.
              </p>
            </Window>
          </div>

          <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Window title="ORDER.EXE" bodyClassName="p-4">
              <div className="mb-3 flex max-h-48 flex-col gap-2 overflow-y-auto scroll-row">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border-2 border-border bg-win-face-2 text-lg">
                      {item.product.image ? (
                        <img src={item.product.image} alt={item.product.name} className="h-full w-full object-contain p-0.5" />
                      ) : (
                        <span>{productDisplayEmoji(item.product.thumbnail_icon, item.product.category?.name)}</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] text-cream">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="font-body text-xs text-yellow">
                      {formatCurrency(item.line_total)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t-2 border-border pt-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-cream/70">Subtotal</span>
                  <span>{formatCurrency(cart.subtotal)}</span>
                </div>
                {coupon && (
                  <div className="flex justify-between text-teal">
                    <span>Coupon ({coupon.code})</span>
                    <span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-cream/70">Shipping</span>
                  <span>{shippingCost === 0 ? 'FREE' : formatCurrency(shippingCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cream/70">Tax (8%)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between border-t-2 border-border pt-2 font-display text-sm text-yellow">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex gap-2">
                  <Input
                    id="couponCode"
                    placeholder="COUPON CODE"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="uppercase"
                  />
                  <Button size="sm" type="button" onClick={applyCoupon} disabled={couponBusy} className="shrink-0">
                    Apply
                  </Button>
                </div>
                {couponError && (
                  <p className="mt-2 font-body text-xs text-orange">! {couponError}</p>
                )}
                {coupon && (
                  <p className="mt-2 font-body text-xs text-teal">
                    ✓ {coupon.code} applied
                  </p>
                )}
              </div>
            </Window>

            {error && (
              <div className="border-2 border-orange bg-orange/10 p-3 font-body text-sm text-orange">
                ! {error}
              </div>
            )}

            <Button type="submit" variant="primary" className="w-full justify-center" disabled={busy}>
              {busy ? 'Processing…' : `Pay ${formatCurrency(total)}`}
            </Button>
            <p className="text-center font-body text-xs text-cream/50">
              <Link to="/cart" className="text-teal underline">
                ← Back to cart
              </Link>
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
