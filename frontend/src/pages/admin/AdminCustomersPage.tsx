import { useCallback, useEffect, useState } from 'react'
import api, { extractApiError } from '@/lib/api'
import type { Paginated, User } from '@/types'
import { formatDate } from '@/lib/format'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PageLoader } from '@/components/ui/Spinner'
import { Window } from '@/components/ui/Window'

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Paginated<User>>({ data: [], meta: {} as Paginated<User>['meta'] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<Paginated<User>>('/admin/customers', {
        params: { page, per_page: 15, search: search || undefined },
      })
      setCustomers(res.data)
      setError(null)
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    void load()
  }, [load])

  const meta = customers.meta
  const lastPage = meta?.last_page ?? 1

  return (
    <div>
      <span className="eyebrow">USER.DB</span>
      <h1 className="section-title">Customers</h1>

      <div className="mb-4">
        <Input
          id="adminCustomerSearch"
          placeholder="Search customers…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {error && <p className="mb-4 font-display text-xs text-orange">! {error}</p>}

      {loading && customers.data.length === 0 ? (
        <PageLoader label="READING USER.DB…" />
      ) : (
        <Window title="USER.DB" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead>
                <tr className="border-b-2 border-cream bg-win-face-2">
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">CUSTOMER</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">EMAIL</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">JOINED</th>
                </tr>
              </thead>
              <tbody>
                {customers.data.map((customer) => (
                  <tr key={customer.id} className="border-b-2 border-border last:border-0">
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-win-face-2 font-display text-[9px] text-yellow">
                          {customer.avatar ?? customer.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="font-bold text-cream">{customer.name}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2 text-teal underline">{customer.email}</td>
                    <td className="px-3 py-2 text-xs text-cream/50">
                      {formatDate(customer.created_at ?? '')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {customers.data.length === 0 && (
            <p className="m-0 p-6 text-center text-sm text-cream/60">No customers match.</p>
          )}
        </Window>
      )}

      {lastPage > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          <Button size="sm" variant="teal" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ◀ Prev
          </Button>
          <span className="self-center font-body text-sm text-cream/70">
            {meta?.current_page ?? 1} / {lastPage}
          </span>
          <Button size="sm" variant="teal" disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>
            Next ▶
          </Button>
        </div>
      )}
    </div>
  )
}
