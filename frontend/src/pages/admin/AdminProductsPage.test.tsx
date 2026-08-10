import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminProductsPage } from '@/pages/admin/AdminProductsPage'
import type { Category, Product } from '@/types'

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

const categories: Category[] = [
  { id: 2, name: 'Keyboards', slug: 'keyboards', icon: null, parent_id: null },
  { id: 3, name: 'Monitors', slug: 'monitors', icon: null, parent_id: null },
]

const keyboard: Product = {
  id: 1,
  name: 'Retro RGB Keyboard',
  slug: 'retro-rgb-keyboard',
  description: 'A clicky retro keyboard.',
  price: 79.99,
  sku: 'KB-RETRO-001',
  stock_quantity: 3,
  in_stock: true,
  low_stock: true,
  thumbnail_icon: '⌨️',
  image: null,
  badge: 'HOT',
  rating_avg: 4.5,
  rating_count: 12,
  is_featured: true,
  is_best_seller: false,
  status: 'active',
  specs: { SWITCHES: 'Linear' },
  category: categories[0],
}

const monitor: Product = {
  ...keyboard,
  id: 2,
  name: 'CRT Monitor',
  slug: 'crt-monitor',
  sku: 'MON-CRT-002',
  price: 149.99,
  stock_quantity: 8,
  low_stock: false,
  badge: 'NEW',
  is_featured: false,
  thumbnail_icon: '🖥️',
  image: 'https://cdn.example.com/monitor.png',
  category: categories[1],
}

const baseMeta = {
  current_page: 1,
  last_page: 2,
  per_page: 15,
  total: 2,
  from: 1,
  to: 1,
  path: '/admin/products',
  first_page_url: '/admin/products?page=1',
  last_page_url: '/admin/products?page=2',
  next_page_url: '/admin/products?page=2',
  prev_page_url: null,
  links: [],
}

function mockCatalog(data: Product[], page = 1, lastPage = 2) {
  get.mockImplementation(
    (url: string, config?: { params?: { page?: number } }) => {
      if (url === '/categories') return Promise.resolve({ data: { data: categories } })
      const current = config?.params?.page ?? page
      return Promise.resolve({
        data: {
          data,
          meta: { ...baseMeta, current_page: current, last_page: lastPage },
        },
      })
    },
  )
}

describe('AdminProductsPage product list', () => {
  beforeEach(() => {
    get.mockReset()
    post.mockReset()
    put.mockReset()
    del.mockReset()
    pushToast.mockReset()
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: vi.fn(() => 'blob:test-preview'),
    })
  })

  it('loads products and renders the catalog table', async () => {
    mockCatalog([keyboard, monitor])
    render(<AdminProductsPage />)

    expect(await screen.findByText('Retro RGB Keyboard')).toBeInTheDocument()
    expect(screen.getByText('CRT Monitor')).toBeInTheDocument()
    expect(screen.getByText('#1 · KB-RETRO-001')).toBeInTheDocument()
    expect(screen.getByText('$79.99')).toBeInTheDocument()
    expect(screen.getByText('$149.99')).toBeInTheDocument()
    expect(screen.getAllByText('ACTIVE')).toHaveLength(2)
    expect(screen.getByText('⌨️')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('/categories')
  })

  it('shows a loader while the initial fetch is pending', () => {
    get.mockImplementation(() => new Promise(() => {}))
    render(<AdminProductsPage />)
    expect(screen.getByText('READING CATALOG.DB…')).toBeInTheDocument()
  })

  it('shows an error message when the fetch fails', async () => {
    get.mockImplementation((url: string) => {
      if (url === '/categories') return Promise.resolve({ data: { data: [] } })
      return Promise.reject({ message: 'Catalog corrupt.' })
    })
    render(<AdminProductsPage />)
    expect(await screen.findByText('! Catalog corrupt.')).toBeInTheDocument()
  })

  it('shows an empty state when no products match', async () => {
    get.mockImplementation((url: string) => {
      if (url === '/categories') return Promise.resolve({ data: { data: [] } })
      return Promise.resolve({ data: { data: [], meta: { ...baseMeta, last_page: 1 } } })
    })
    render(<AdminProductsPage />)
    expect(await screen.findByText('No products match.')).toBeInTheDocument()
  })

  it('re-fetches with the search term and resets to page one', async () => {
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    get.mockClear()
    await userEvent.type(screen.getByPlaceholderText(/Search products/), 'keyboard')

    await waitFor(() => expect(get).toHaveBeenCalled())
    const [, config] = get.mock.calls[get.mock.calls.length - 1] as [
      string,
      { params?: { search?: string; page?: number } },
    ]
    expect(config?.params).toMatchObject({ search: 'keyboard', page: 1 })
  })

  it('paginates with prev/next controls', async () => {
    mockCatalog([keyboard], 1, 2)
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    expect(screen.getByText('1 / 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '◀ Prev' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Next ▶' }))
    await waitFor(() => expect(screen.getByText('2 / 2')).toBeInTheDocument())
    expect(get).toHaveBeenLastCalledWith(
      '/admin/products',
      expect.objectContaining({ params: expect.objectContaining({ page: 2 }) }),
    )
    expect(screen.getByRole('button', { name: 'Next ▶' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '◀ Prev' })).toBeEnabled()
  })
})

describe('AdminProductsPage create', () => {
  beforeEach(() => {
    get.mockReset()
    post.mockReset()
    put.mockReset()
    del.mockReset()
    pushToast.mockReset()
  })

  it('opens the create modal with the first category preselected', async () => {
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: '+ New Product' }))

    expect(screen.getByRole('dialog', { name: 'NEW_PRODUCT.EXE' })).toBeInTheDocument()
    expect(screen.getByLabelText('CATEGORY')).toHaveValue('2')
    expect(screen.getByRole('button', { name: 'Create Product' })).toBeInTheDocument()
  })

  it('submits the form to POST /admin/products and reloads', async () => {
    post.mockResolvedValue({ data: {} })
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: '+ New Product' }))
    await userEvent.type(screen.getByLabelText('NAME'), 'New Mech Board')
    await userEvent.type(screen.getByLabelText('DESCRIPTION'), 'Clacky and fast.')
    fireEvent.change(screen.getByLabelText('PRICE ($)'), { target: { value: '129.99' } })
    fireEvent.change(screen.getByLabelText('STOCK'), { target: { value: '5' } })
    await userEvent.type(screen.getByLabelText('SKU'), 'MB-001')

    await userEvent.click(screen.getByRole('button', { name: 'Create Product' }))

    await waitFor(() => expect(post).toHaveBeenCalled())
    const [url, body] = post.mock.calls[0] as [string, FormData]
    expect(url).toBe('/admin/products')
    expect(body).toBeInstanceOf(FormData)
    expect(body.get('name')).toBe('New Mech Board')
    expect(body.get('description')).toBe('Clacky and fast.')
    expect(body.get('price')).toBe('129.99')
    expect(body.get('stock_quantity')).toBe('5')
    expect(body.get('sku')).toBe('MB-001')
    expect(body.get('category_id')).toBe('2')
    expect(body.get('status')).toBe('active')
    expect(body.get('is_featured')).toBe('0')
    expect(body.get('is_best_seller')).toBe('0')
    expect(pushToast).toHaveBeenCalledWith('Product created.')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => {
      expect(get.mock.calls.filter((c) => c[0] === '/admin/products').length).toBeGreaterThan(1)
    })
  })

  it('submits a new product with the entered values', async () => {
    post.mockResolvedValue({ data: {} })
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: '+ New Product' }))
    await userEvent.type(screen.getByLabelText('NAME'), 'New Mech Board')
    fireEvent.change(screen.getByLabelText('PRICE ($)'), { target: { value: '100' } })
    fireEvent.change(screen.getByLabelText('STOCK'), { target: { value: '5' } })
    await userEvent.type(screen.getByLabelText('SKU'), 'MB-003')

    await userEvent.click(screen.getByRole('button', { name: 'Create Product' }))

    await waitFor(() => expect(post).toHaveBeenCalled())
    const [url, body] = post.mock.calls[0] as [string, FormData]
    expect(url).toBe('/admin/products')
    expect(body.get('price')).toBe('100')
    expect(body.get('stock_quantity')).toBe('5')
  })

  it('shows field validation errors returned by the API', async () => {
    post.mockRejectedValue({
      message: 'The given data was invalid.',
      errors: { sku: ['The sku has already been taken.'] },
    })
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: '+ New Product' }))
    await userEvent.type(screen.getByLabelText('NAME'), 'New Mech Board')
    fireEvent.change(screen.getByLabelText('PRICE ($)'), { target: { value: '99' } })
    fireEvent.change(screen.getByLabelText('STOCK'), { target: { value: '2' } })
    await userEvent.type(screen.getByLabelText('SKU'), 'KB-RETRO-001')

    await userEvent.click(screen.getByRole('button', { name: 'Create Product' }))

    await waitFor(() =>
      expect(pushToast).toHaveBeenCalledWith('The sku has already been taken.', 'error'),
    )
    expect(screen.getByRole('dialog', { name: 'NEW_PRODUCT.EXE' })).toBeInTheDocument()
  })

  it('disables the submit button while a create is in flight', async () => {
    let resolvePost: ((value: { data: object }) => void) | undefined
    post.mockImplementation(
      () =>
        new Promise<{ data: object }>((resolve) => {
          resolvePost = resolve
        }),
    )
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: '+ New Product' }))
    await userEvent.type(screen.getByLabelText('NAME'), 'New Mech Board')
    fireEvent.change(screen.getByLabelText('PRICE ($)'), { target: { value: '99' } })
    fireEvent.change(screen.getByLabelText('STOCK'), { target: { value: '2' } })
    await userEvent.type(screen.getByLabelText('SKU'), 'MB-001')

    await userEvent.click(screen.getByRole('button', { name: 'Create Product' }))

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()

    await act(async () => {
      resolvePost?.({ data: {} })
    })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('cancelling closes the modal without saving', async () => {
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: '+ New Product' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })
})

describe('AdminProductsPage edit & delete', () => {
  beforeEach(() => {
    get.mockReset()
    post.mockReset()
    put.mockReset()
    del.mockReset()
    pushToast.mockReset()
  })

  it('pre-fills the edit form and PUTs the changes', async () => {
    put.mockResolvedValue({ data: {} })
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }))

    const dialog = screen.getByRole('dialog', { name: 'EDIT_PRODUCT.EXE' })
    expect(within(dialog).getByLabelText('NAME')).toHaveValue('Retro RGB Keyboard')
    expect(within(dialog).getByLabelText('PRICE ($)')).toHaveValue(79.99)
    expect(within(dialog).getByLabelText('STATUS')).toHaveValue('active')
    expect(within(dialog).getByLabelText('Featured')).toBeChecked()
    expect(within(dialog).getByLabelText('Best seller')).not.toBeChecked()

    await userEvent.clear(within(dialog).getByLabelText('NAME'))
    await userEvent.type(within(dialog).getByLabelText('NAME'), 'Retro RGB Keyboard V2')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => expect(put).toHaveBeenCalled())
    const [url, body] = put.mock.calls[0] as [string, FormData]
    expect(url).toBe('/admin/products/1')
    expect(body.get('name')).toBe('Retro RGB Keyboard V2')
    expect(body.get('status')).toBe('active')
    expect(body.get('is_featured')).toBe('1')
    expect(pushToast).toHaveBeenCalledWith('Product updated.')
  })

  it('deletes a product after confirmation', async () => {
    del.mockResolvedValue({ data: {} })
    mockCatalog([keyboard, monitor])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getAllByRole('button', { name: '✕' })[0])
    const dialog = await screen.findByRole('dialog', { name: 'DELETE_PRODUCT.EXE' })
    expect(screen.getByText(/delete the product/i)).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(del).toHaveBeenCalledWith('/admin/products/1'))
    expect(pushToast).toHaveBeenCalledWith('Product deleted.', 'info')
  })

  it('does not delete when the confirmation is cancelled', async () => {
    del.mockResolvedValue({ data: {} })
    mockCatalog([keyboard, monitor])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getAllByRole('button', { name: '✕' })[0])
    const dialog = await screen.findByRole('dialog', { name: 'DELETE_PRODUCT.EXE' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(del).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog', { name: 'DELETE_PRODUCT.EXE' })).not.toBeInTheDocument()
  })

  it('marks an existing image for removal when editing', async () => {
    put.mockResolvedValue({ data: {} })
    mockCatalog([monitor])
    render(<AdminProductsPage />)
    await screen.findByText('CRT Monitor')

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }))

    const dialog = screen.getByRole('dialog', { name: 'EDIT_PRODUCT.EXE' })
    expect(within(dialog).getByAltText('Product preview')).toHaveAttribute(
      'src',
      'https://cdn.example.com/monitor.png',
    )

    await userEvent.click(within(dialog).getByRole('button', { name: '✕ Remove' }))

    expect(within(dialog).getByText(/Image will be removed on save/)).toBeInTheDocument()
    expect(within(dialog).queryByAltText('Product preview')).not.toBeInTheDocument()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }))
    await waitFor(() => expect(put).toHaveBeenCalled())
    const fd = put.mock.calls[0][1] as FormData
    expect(fd.get('remove_image')).toBe('1')
  })
})

describe('AdminProductsPage image handling', () => {
  beforeEach(() => {
    get.mockReset()
    post.mockReset()
    put.mockReset()
    del.mockReset()
    pushToast.mockReset()
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: vi.fn(() => 'blob:test-preview'),
    })
  })

  it('previews a chosen file and can remove it', async () => {
    mockCatalog([keyboard])
    render(<AdminProductsPage />)
    await screen.findByText('Retro RGB Keyboard')

    await userEvent.click(screen.getByRole('button', { name: '+ New Product' }))

    const file = new File(['x'], 'keyboard.png', { type: 'image/png' })
    await userEvent.upload(screen.getByLabelText('Choose File…'), file)

    expect(await screen.findByAltText('Product preview')).toHaveAttribute('src', 'blob:test-preview')

    await userEvent.click(screen.getByRole('button', { name: '✕ Remove' }))
    expect(screen.queryByAltText('Product preview')).not.toBeInTheDocument()
  })
})
