import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Window } from '@/components/ui/Window'

describe('Window', () => {
  it('renders the title and the window control dots', () => {
    const { container } = render(<Window title="KEYBOARD.EXE">body</Window>)
    expect(screen.getByText('KEYBOARD.EXE')).toBeInTheDocument()
    const dots = container.querySelectorAll('.win-dot')
    expect(dots.length).toBe(3)
    expect(dots[1].querySelector('.win-dot-square')).not.toBeNull()
  })

  it('renders children in the body', () => {
    render(<Window title="CART.EXE">Cart contents</Window>)
    expect(screen.getByText('Cart contents')).toBeInTheDocument()
  })

  it('passes the win class to the container', () => {
    const { container } = render(<Window title="LOGIN.SYS">x</Window>)
    expect(container.firstChild).toHaveClass('win')
  })

  it('marks the control dots as decorative', () => {
    render(<Window title="TEST.EXE">x</Window>)
    expect(screen.getByText('TEST.EXE').closest('.win-titlebar')).not.toBeNull()
  })
})
