import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { extractApiError } from '@/lib/api'
import type {
  Category,
  Paginated,
  Product,
  ProductFilters,
  ResourceCollection,
} from '@/types'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { WiredProductCard } from '@/components/product/WiredProductCard'
import { cn } from '@/lib/cn'

const SORTS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
]

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Paginated<Product>>({ data: [], meta: {} as Paginated<Product>['meta'] })
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState('')

  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || 'popular'
  const page = Number(searchParams.get('page') || '1')

  useEffect(() => {
    api
      .get<ResourceCollection<Category>>('/categories')
      .then((res) => setCategories(res.data.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    const params: ProductFilters = {
      sort: sort as ProductFilters['sort'],
      page,
      per_page: 12,
      category: category || undefined,
      search: search || undefined,
      in_stock: inStockOnly || undefined,
      max_price: maxPrice ? Number(maxPrice) : undefined,
    }

    api
      .get<Paginated<Product>>('/products', { params })
      .then((res) => {
        if (active) setProducts(res.data)
      })
      .catch((err) => {
        if (active) setError(extractApiError(err).message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [category, search, sort, page, inStockOnly, maxPrice])

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams)
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === '') next.delete(key)
        else next.set(key, value)
      }
      setSearchParams(next, { replace: false })
    },
    [searchParams, setSearchParams],
  )

  const meta = products.meta
  const lastPage = meta?.last_page ?? 1
  const currentPage = meta?.current_page ?? 1

  const pages = Array.from({ length: lastPage }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === lastPage || Math.abs(p - currentPage) <= 1,
  )

  return (
    <>
      <section className="border-b-2 border-border bg-bg-dark/60 pb-10 pt-12">
        <div className="wrap">
          <span className="eyebrow">C:\CATALOG\*.SYS</span>
          <h1 className="m-0 mb-2 text-[clamp(24px,4vw,40px)] text-cream">
            {category ? category.replace(/-/g, ' ') : 'Product Catalog'}
          </h1>
          <p className="m-0 max-w-[560px] text-[15px] text-[#c9c3ea]">
            {search
              ? `Search results for "${search}"`
              : 'Browse the full inventory — 56 programs, all running.'}
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="wrap grid gap-8 md:grid-cols-[240px_1fr]">
          <aside className="space-y-6 md:sticky md:top-24 md:self-start">
            <div className="win">
              <div className="win-titlebar">
                <span>FILTER.EXE</span>
                <span className="win-dots" aria-hidden="true">
                  <span className="win-dot">□</span>
                </span>
              </div>
              <div className="win-body space-y-4 p-4">
                <div>
                  <label className="mb-1.5 block font-display text-[9px] text-yellow">
                    CATEGORY
                  </label>
                  <div className="flex flex-col gap-1">
                    <button
                      className={cn(
                        'border-2 border-transparent px-2 py-1 text-left font-body text-[13px]',
                        !category ? 'border-cream bg-win-face-2 text-cream' : 'text-[#c9c3ea] hover:border-cream',
                      )}
                      onClick={() => updateParams({ category: null, page: null })}
                    >
                      All Categories
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        className={cn(
                          'border-2 border-transparent px-2 py-1 text-left font-body text-[13px]',
                          category === c.slug
                            ? 'border-cream bg-win-face-2 text-cream'
                            : 'text-[#c9c3ea] hover:border-cream',
                        )}
                        onClick={() => updateParams({ category: c.slug, page: null })}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="inStock"
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 accent-orange"
                  />
                  <label htmlFor="inStock" className="font-body text-[13px] text-cream">
                    In stock only
                  </label>
                </div>

                <Input
                  label="MAX PRICE ($)"
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="e.g. 100"
                />
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="m-0 font-body text-sm text-cream/70">
                {loading ? 'Scanning…' : `${meta?.total ?? 0} item(s) found`}
              </p>
              <Select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value, page: null })}
                className="w-auto"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </div>

            {error ? (
              <p className="font-display text-xs text-orange">! {error}</p>
            ) : loading ? (
              <PageLoader label="SCANNING CATALOG…" />
            ) : products.data.length === 0 ? (
              <div className="border-2 border-dashed border-border p-10 text-center">
                <div className="mb-3 text-4xl" aria-hidden="true">
                  🔍
                </div>
                <p className="m-0 font-display text-[10px] text-teal">
                  NO FILES FOUND
                </p>
                <p className="mt-2 text-sm text-cream/60">
                  Try clearing your filters or searching for something else.
                </p>
                <Button
                  variant="ghost"
                  className="mt-4"
                  onClick={() => setSearchParams({}, { replace: false })}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid-3">
                  {products.data.map((product) => (
                    <WiredProductCard key={product.id} product={product} />
                  ))}
                </div>

                {lastPage > 1 && (
                  <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
                    <Button
                      size="sm"
                      variant="teal"
                      disabled={!meta?.prev_page_url}
                      onClick={() => updateParams({ page: String(currentPage - 1) })}
                    >
                      ◀
                    </Button>
                    {pages.map((p, i) => (
                      <span key={p} className="flex items-center gap-1.5">
                        {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-cream/40">…</span>}
                        <Button
                          size="sm"
                          variant={p === currentPage ? 'yellow' : 'teal'}
                          aria-current={p === currentPage ? 'page' : undefined}
                          onClick={() => updateParams({ page: String(p) })}
                        >
                          {p}
                        </Button>
                      </span>
                    ))}
                    <Button
                      size="sm"
                      variant="teal"
                      disabled={!meta?.next_page_url}
                      onClick={() => updateParams({ page: String(currentPage + 1) })}
                    >
                      ▶
                    </Button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
