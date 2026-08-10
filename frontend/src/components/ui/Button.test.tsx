import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/Button'

describe('Button', () => {
  it('renders its children', () => {
    render(<Button>Add to Cart</Button>)
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeInTheDocument()
  })

  it('applies the primary variant classes by default', () => {
    render(<Button>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn.className).toContain('bg-orange')
    expect(btn.className).toContain('font-display')
  })

  it('applies the secondary variant classes', () => {
    render(<Button variant="secondary">Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' }).className).toContain('bg-teal')
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Press</Button>)
    await user.click(screen.getByRole('button', { name: 'Press' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('respects the disabled attribute', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button onClick={onClick} disabled>
        Locked
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Locked' })
    expect(btn).toBeDisabled()
    await user.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps a visible focus outline class for keyboard users', () => {
    render(<Button>Focus</Button>)
    expect(screen.getByRole('button', { name: 'Focus' }).className).toContain(
      'focus-visible:outline-yellow',
    )
  })
})
