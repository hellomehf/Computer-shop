import { useCallback, useEffect, useState, type FormEvent } from 'react'
import api, { extractApiError } from '@/lib/api'
import type { Address, ResourceCollection } from '@/types'
import { useUI } from '@/contexts/UIState'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Window } from '@/components/ui/Window'
import { PageLoader } from '@/components/ui/Spinner'

const EMPTY_FORM = {
  label: 'Home',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postal_code: '',
  country: 'US',
  is_default: false,
}

export function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Address | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { pushToast } = useUI()

  const load = useCallback(async () => {
    try {
      const res = await api.get<ResourceCollection<Address>>('/account/addresses')
      setAddresses(res.data.data)
    } catch {
      setAddresses([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const startEdit = (address: Address) => {
    setEditing(address)
    setForm({
      label: address.label,
      line1: address.line1,
      line2: address.line2 ?? '',
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      country: address.country,
      is_default: address.is_default,
    })
    setShowForm(true)
    setError(null)
  }

  const startNew = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
    setError(null)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const payload = {
        label: form.label,
        line1: form.line1,
        line2: form.line2 || undefined,
        city: form.city,
        state: form.state || undefined,
        postal_code: form.postal_code,
        country: form.country,
        is_default: form.is_default,
      }
      if (editing) {
        await api.patch(`/account/addresses/${editing.id}`, payload)
        pushToast('Address updated.')
      } else {
        await api.post('/account/addresses', payload)
        pushToast('Address saved.')
      }
      setShowForm(false)
      setEditing(null)
      setForm(EMPTY_FORM)
      await load()
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const setDefault = async (address: Address) => {
    try {
      await api.patch(`/account/addresses/${address.id}/default`)
      pushToast('Default address set.')
      await load()
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    }
  }

  const remove = async (address: Address) => {
    try {
      await api.delete(`/account/addresses/${address.id}`)
      pushToast('Address deleted.', 'info')
      await load()
    } catch (err) {
      pushToast(extractApiError(err).message, 'error')
    }
  }

  if (loading) return <PageLoader label="LOADING ADDRESS.BOOK…" />

  return (
    <div>
      <span className="eyebrow">ADDRESS.BOOK</span>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="m-0 text-[clamp(20px,3vw,30px)] text-cream">Addresses</h1>
        <Button size="sm" variant="teal" onClick={startNew}>
          + New Address
        </Button>
      </div>

      {addresses.length === 0 && !showForm ? (
        <div className="border-2 border-dashed border-border p-8 text-center">
          <p className="m-0 font-display text-[10px] text-teal">NO ADDRESSES SAVED</p>
          <p className="mt-2 text-sm text-cream/60">Add an address to speed up checkout.</p>
        </div>
      ) : (
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <div key={address.id} className="win">
              <div className="win-titlebar">
                <span>{address.label.toUpperCase()}</span>
                <span className="win-dots" aria-hidden="true">
                  <span className="win-dot">□</span>
                </span>
              </div>
              <div className="win-body p-4">
                {address.is_default && (
                  <span className="mb-2 inline-block border-2 border-yellow px-2 py-0.5 font-display text-[8px] text-yellow">
                    ★ DEFAULT
                  </span>
                )}
                <p className="m-0 text-sm text-cream">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}
                  <br />
                  {address.city}
                  {address.state ? `, ${address.state}` : ''} {address.postal_code}
                  <br />
                  {address.country}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="purple" onClick={() => startEdit(address)}>
                    Edit
                  </Button>
                  {!address.is_default && (
                    <Button size="sm" variant="teal" onClick={() => setDefault(address)}>
                      Set Default
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto px-2 text-orange"
                    onClick={() => remove(address)}
                  >
                    ✕
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <Window title={editing ? 'EDIT_ADDRESS.EXE' : 'NEW_ADDRESS.EXE'} bodyClassName="p-4">
          <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            <Input
              id="addrLabel"
              label="LABEL"
              value={form.label}
              onChange={(e) => set('label')(e.target.value)}
              placeholder="Home / Work"
            />
            <div />
            <div className="sm:col-span-2">
              <Input
                id="addrLine1"
                label="ADDRESS LINE 1"
                required
                value={form.line1}
                onChange={(e) => set('line1')(e.target.value)}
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
              <option value="US">US</option>
              <option value="CA">CA</option>
              <option value="UK">UK</option>
              <option value="DE">DE</option>
              <option value="FR">FR</option>
              <option value="AU">AU</option>
            </Select>
            <label className="flex items-center gap-2 font-body text-sm text-cream">
              <input
                type="checkbox"
                checked={form.is_default}
                onChange={(e) => setForm((prev) => ({ ...prev, is_default: e.target.checked }))}
                className="h-4 w-4 accent-orange"
              />
              Set as default
            </label>
            {error && <p className="m-0 sm:col-span-2 text-sm text-orange">! {error}</p>}
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? 'Saving…' : 'Save Address'}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Window>
      )}
    </div>
  )
}
