import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage'
import type { Category } from '@/types'

const { get, post, put, del, pushToast } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  del: vi.fn(),
  pushToast: vi.fn(),
}))

vi.mock('@/lib/api', () => ({
  default: {
    get: (...args: unknown[]) => get(...args),
    post: (...args: unknown[]) => post(...args),
    put: (...args: unknown[]) => put(...args),
    delete: (...args: unknown[]) => del(...args),
  },
  extractApiError: (err: unknown) => {
    const e = err as { message?: string; errors?: Record<string, string[]> }
    return { message: e?.message ?? 'Something went wrong.', errors: e?.errors }
  },
}))

vi.mock('@/contexts/UIState', () => ({
  useUI: () => ({ pushToast }),
}))

const keyboards: Category = {
  id: 2,
  name: 'Keyboards',
  slug: 'keyboards',
  icon: '⌨',
  parent_id: null,
  products_count: 12,
}

const mousePads: Category = {
  id: 3,
  name: 'Mouse Pads',
  slug: 'mouse-pads',
  icon: '🖥',
  parent_id: null,
  products_count: 0,
}

function mockCategories(categories: Category[]) {
  get.mockImplementation((url: string) => {
    if (url === '/admin/categories') {
      return Promise.resolve({ data: { data: categories } })
    }
    return Promise.resolve({ data: { data: [] } })
  })
}

describe('AdminCategoriesPage delete', () => {
  beforeEach(() => {
    get.mockReset()
    post.mockReset()
    put.mockReset()
    del.mockReset()
    pushToast.mockReset()
  })

  it('blocks deleting a category that still has products and warns', async () => {
    mockCategories([keyboards])
    render(<AdminCategoriesPage />)
    await screen.findByText('Keyboards')

    await userEvent.click(screen.getByRole('button', { name: '✕' }))

    expect(pushToast).toHaveBeenCalledWith(
      'Cannot delete "Keyboards" — it still has 12 products. Move or delete them first.',
      'error',
    )
    expect(del).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('deletes an empty category after confirmation', async () => {
    del.mockResolvedValue({ data: { message: 'Category deleted.' } })
    mockCategories([mousePads])
    render(<AdminCategoriesPage />)
    await screen.findByText('Mouse Pads')

    await userEvent.click(screen.getByRole('button', { name: '✕' }))
    const dialog = await screen.findByRole('dialog', { name: 'DELETE_CATEGORY.EXE' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(del).toHaveBeenCalledWith('/admin/categories/3'))
    expect(pushToast).toHaveBeenCalledWith('Category deleted.', 'info')
  })

  it('does not delete when the confirmation is cancelled', async () => {
    del.mockResolvedValue({ data: { message: 'Category deleted.' } })
    mockCategories([mousePads])
    render(<AdminCategoriesPage />)
    await screen.findByText('Mouse Pads')

    await userEvent.click(screen.getByRole('button', { name: '✕' }))
    const dialog = await screen.findByRole('dialog', { name: 'DELETE_CATEGORY.EXE' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(del).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog', { name: 'DELETE_CATEGORY.EXE' })).not.toBeInTheDocument()
  })
})
