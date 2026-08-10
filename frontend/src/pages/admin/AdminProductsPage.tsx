import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import api, { extractApiError } from '@/lib/api'
import { productDisplayEmoji } from '@/lib/productVisual'
import type { Category, Paginated, Product, ResourceCollection } from '@/types'
import { formatCurrency } from '@/lib/format'
import { useUI } from '@/contexts/UIState'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageLoader } from '@/components/ui/Spinner'
import { Window } from '@/components/ui/Window'

interface ProductForm {
  name: string
  description: string
  price: string
  sku: string
  stock_quantity: string
  category_id: string
  thumbnail_icon: string
  badge: string
  status: string
  is_featured: boolean
  is_best_seller: boolean
  specs: string
  imageFile: File | null
  removeImage: boolean
}

const EMPTY: ProductForm = {
  name: '',
  description: '',
  price: '',
  sku: '',
  stock_quantity: '',
  category_id: '',
  thumbnail_icon: '🖥',
  badge: '',
  status: 'active',
  is_featured: false,
  is_best_seller: false,
  specs: '',
  imageFile: null,
  removeImage: false,
}

export function AdminProductsPage() {
  const [products, setProducts] = useState<Paginated<Product>>({ data: [], meta: {} as Paginated<Product>['meta'] })
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<ProductForm>(EMPTY)
  const [busy, setBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)
  const { pushToast } = useUI()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<Paginated<Product>>('/admin/products', {
        params: { page, per_page: 15, search: search || undefined },
      })
      setProducts(res.data)
      setError(null)
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    api
      .get<ResourceCollection<Category>>('/categories')
      .then((res) => setCategories(res.data.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY, category_id: categories[0]?.id ? String(categories[0].id) : '' })
    setModalOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setForm({
      name: product.name,
      description: product.description ?? '',
      price: String(product.price),
      sku: product.sku ?? '',
      stock_quantity: String(product.stock_quantity),
      category_id: product.category ? String(product.category.id) : '',
      thumbnail_icon: product.thumbnail_icon ?? '🖥',
      badge: product.badge ?? '',
      status: product.status,
      is_featured: product.is_featured,
      is_best_seller: product.is_best_seller,
      specs: product.specs ? JSON.stringify(product.specs, null, 2) : '',
      imageFile: null,
      removeImage: false,
    })
    setModalOpen(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      if (form.description.trim()) fd.append('description', form.description)
      fd.append('price', form.price)
      if (form.sku.trim()) fd.append('sku', form.sku)
      fd.append('stock_quantity', form.stock_quantity)
      fd.append('category_id', form.category_id)
      if (form.thumbnail_icon.trim()) fd.append('thumbnail_icon', form.thumbnail_icon)
      if (form.badge) fd.append('badge', form.badge)
      fd.append('status', form.status)
      fd.append('is_featured', form.is_featured ? '1' : '0')
      fd.append('is_best_seller', form.is_best_seller ? '1' : '0')
      if (form.specs.trim()) fd.append('specs', form.specs)
      if (form.imageFile) fd.append('image', form.imageFile)
      if (editing && form.removeImage) fd.append('remove_image', '1')

      if (editing) {
        await api.put(`/admin/products/${editing.id}`, fd)
        pushToast('Product updated.')
      } else {
        await api.post('/admin/products', fd)
        pushToast('Product created.')
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      const apiError = extractApiError(err)
      const firstFieldError = apiError.errors ? Object.values(apiError.errors)[0]?.[0] : undefined
      pushToast(firstFieldError ?? apiError.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async (product: Product) => {
    setDeleting(true)
    try {
      await api.delete(`/admin/products/${product.id}`)
      pushToast('Product deleted.', 'info')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setDeleteTarget(null)
      pushToast(extractApiError(err).message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  const set = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const onImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    if (file) {
      set('imageFile', file)
      set('removeImage', false)
    }
    e.target.value = ''
  }

  const clearImage = () => {
    set('imageFile', null)
    if (editing) set('removeImage', true)
  }

  const newFilePreview = useMemo(
    () => (form.imageFile ? URL.createObjectURL(form.imageFile) : null),
    [form.imageFile],
  )
  const previewUrl = newFilePreview ?? (editing?.image && !form.removeImage ? editing.image : null)

  const meta = products.meta
  const lastPage = meta?.last_page ?? 1

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">CATALOG.DB</span>
          <h1 className="m-0 text-[clamp(20px,3vw,30px)] text-cream">Products</h1>
        </div>
        <Button size="sm" variant="teal" onClick={openCreate}>
          + New Product
        </Button>
      </div>

      <div className="mb-4">
        <Input
          id="adminSearch"
          placeholder="Search products…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {error && <p className="mb-4 font-display text-xs text-orange">! {error}</p>}

      {loading && products.data.length === 0 ? (
        <PageLoader label="READING CATALOG.DB…" />
      ) : (
        <Window title="PRODUCTS.DB" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead>
                <tr className="border-b-2 border-cream bg-win-face-2">
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">ITEM</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">PRICE</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">STOCK</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">STATUS</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {products.data.map((product) => (
                  <tr key={product.id} className="border-b-2 border-border last:border-0">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        {product.image ? (
                          <img src={product.image} alt="" className="h-8 w-8 object-contain" />
                        ) : (
                          <span className="text-xl">{productDisplayEmoji(product.thumbnail_icon, product.category?.name)}</span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-bold text-cream">{product.name}</div>
                          <div className="text-xs text-cream/50">#{product.id} · {product.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 font-display text-xs text-yellow">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-3 py-2">
                      <span className={product.low_stock ? 'text-orange' : 'text-teal'}>
                        {product.stock_quantity}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className="border-2 border-cream bg-win-face-2 px-2 py-0.5 font-display text-[8px] text-cream">
                        {product.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="purple" onClick={() => openEdit(product)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="ghost" className="px-2 text-orange" onClick={() => setDeleteTarget(product)}>
                          ✕
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {products.data.length === 0 && (
            <p className="m-0 p-6 text-center text-sm text-cream/60">No products match.</p>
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'EDIT_PRODUCT.EXE' : 'NEW_PRODUCT.EXE'}
      >
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input id="pName" label="NAME" required value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              id="pDesc"
              label="DESCRIPTION"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>
          <Input id="pPrice" label="PRICE ($)" type="number" min={0} step="0.01" required value={form.price} onChange={(e) => set('price', e.target.value)} />
          <Input id="pSku" label="SKU" value={form.sku} onChange={(e) => set('sku', e.target.value)} hint="Optional — auto-generated from the category (e.g. KEY-001)." />
          <Input id="pStock" label="STOCK" type="number" min={0} required value={form.stock_quantity} onChange={(e) => set('stock_quantity', e.target.value)} />
          <Select id="pCat" label="CATEGORY" required value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input id="pIcon" label="THUMB ICON (EMOJI)" maxLength={20} value={form.thumbnail_icon} onChange={(e) => set('thumbnail_icon', e.target.value)} />
          <div className="sm:col-span-2">
            <label className="mb-1 block font-display text-[8px] text-yellow">PRODUCT IMAGE (OPTIONAL)</label>
            <div className="flex items-center gap-4">
              <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center overflow-hidden border-2 border-border bg-bg-dark">
                {previewUrl ? (
                  <img src={previewUrl} alt="Product preview" className="h-[120px] w-[120px] object-contain" />
                ) : (
                  <span className="text-[40px] opacity-40">🖼</span>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="cursor-pointer border-2 border-cream bg-win-face-2 px-3 py-1.5 font-display text-[8px] text-cream transition-colors hover:bg-win-face-3">
                  {form.imageFile ? 'Replace Image…' : previewUrl ? 'Replace Image…' : 'Choose File…'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={onImageFile}
                  />
                </label>
                {previewUrl && (
                  <Button type="button" size="sm" variant="ghost" className="px-2 text-orange" onClick={clearImage}>
                    ✕ Remove
                  </Button>
                )}
              </div>
            </div>
            <p className="m-0 mt-1 font-body text-[10px] text-cream/50">
              JPG, PNG or WEBP up to 2MB. {form.removeImage && 'Image will be removed on save.'}
            </p>
          </div>
          <Select id="pBadge" label="BADGE" value={form.badge} onChange={(e) => set('badge', e.target.value)}>
            <option value="">None</option>
            <option value="NEW">NEW</option>
            <option value="HOT">HOT</option>
            <option value="LIMITED">LIMITED</option>
          </Select>
          <Select id="pStatus" label="STATUS" value={form.status} onChange={(e) => set('status', e.target.value)}>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </Select>
          <div className="sm:col-span-2">
            <Textarea
              id="pSpecs"
              label="SPECS (JSON)"
              value={form.specs}
              onChange={(e) => set('specs', e.target.value)}
              placeholder='{"SWITCHES": "Linear", "LAYOUT": "TKL"}'
              hint="Valid JSON object of key/value pairs."
            />
          </div>
          <label className="flex items-center gap-2 font-body text-sm text-cream">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} className="h-4 w-4 accent-orange" />
            Featured
          </label>
          <label className="flex items-center gap-2 font-body text-sm text-cream">
            <input type="checkbox" checked={form.is_best_seller} onChange={(e) => set('is_best_seller', e.target.checked)} className="h-4 w-4 accent-orange" />
            Best seller
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save Changes' : 'Create Product'}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="DELETE_PRODUCT.EXE"
        message={
          deleteTarget ? (
            <>
              Are you sure you want to delete the product <strong>"{deleteTarget.name}"</strong>?
              This cannot be undone.
            </>
          ) : null
        }
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && confirmDelete(deleteTarget)}
      />
    </div>
  )
}
