import { useEffect, useState, type FormEvent } from 'react'
import api, { extractApiError } from '@/lib/api'
import type { Category, ResourceCollection } from '@/types'
import { useUI } from '@/contexts/UIState'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageLoader } from '@/components/ui/Spinner'
import { Window } from '@/components/ui/Window'

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [icon, setIcon] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)
  const { pushToast } = useUI()

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get<ResourceCollection<Category>>('/admin/categories')
      setCategories(res.data.data)
      setError(null)
    } catch (err) {
      setError(extractApiError(err).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setName('')
    setSlug('')
    setIcon('')
    setModalOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditing(category)
    setName(category.name)
    setSlug(category.slug)
    setIcon(category.icon ?? '')
    setModalOpen(true)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing.id}`, { name, slug, icon: icon || null })
        pushToast('Category updated.')
      } else {
        await api.post('/admin/categories', { name, slug, icon: icon || null })
        pushToast('Category created.')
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

  const onDeleteClick = (category: Category) => {
    const count = category.products_count ?? 0
    if (count > 0) {
      pushToast(
        `Cannot delete "${category.name}" — it still has ${count} product${count === 1 ? '' : 's'}. Move or delete them first.`,
        'error',
      )
      return
    }
    setDeleteTarget(category)
  }

  const confirmDelete = async (category: Category) => {
    setDeleting(true)
    try {
      const res = await api.delete(`/admin/categories/${category.id}`)
      pushToast(res.data.message ?? 'Category deleted.', 'info')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setDeleteTarget(null)
      pushToast(extractApiError(err).message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">CATALOG.DB</span>
          <h1 className="m-0 text-[clamp(20px,3vw,30px)] text-cream">Categories</h1>
        </div>
        <Button size="sm" variant="teal" onClick={openCreate}>
          + New Category
        </Button>
      </div>

      {error && <p className="mb-4 font-display text-xs text-orange">! {error}</p>}

      {loading && categories.length === 0 ? (
        <PageLoader label="READING CATALOG.DB…" />
      ) : (
        <Window title="CATEGORIES.DB" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body text-sm">
              <thead>
                <tr className="border-b-2 border-cream bg-win-face-2">
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">CATEGORY</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">SLUG</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">PRODUCTS</th>
                  <th className="px-3 py-2 font-display text-[8px] text-yellow">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="border-b-2 border-border last:border-0">
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2 font-bold text-cream">
                        <span className="text-xl">{category.icon ?? '🗂'}</span>
                        {category.name}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-cream/60">/{category.slug}</td>
                    <td className="px-3 py-2 font-display text-xs text-teal">
                      {category.products_count ?? 0}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="purple" onClick={() => openEdit(category)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="px-2 text-orange"
                          onClick={() => onDeleteClick(category)}
                        >
                          ✕
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {categories.length === 0 && (
            <p className="m-0 p-6 text-center text-sm text-cream/60">No categories yet.</p>
          )}
        </Window>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'EDIT_CATEGORY.EXE' : 'NEW_CATEGORY.EXE'}
      >
        <form onSubmit={submit} className="grid gap-3">
          <Input id="cName" label="NAME" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            id="cSlug"
            label="SLUG"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
          />
          <Input
            id="cIcon"
            label="ICON (EMOJI)"
            maxLength={20}
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="DELETE_CATEGORY.EXE"
        message={
          deleteTarget ? (
            <>
              Are you sure you want to delete the category <strong>"{deleteTarget.name}"</strong>?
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
