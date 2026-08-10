import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StarRating } from '@/components/ui/StarRating'

describe('StarRating', () => {
  it('announces the rating via aria-label', () => {
    render(<StarRating rating={4.5} />)
    expect(screen.getByLabelText('Rated 4.5 out of 5')).toBeInTheDocument()
  })

  it('renders five star glyphs', () => {
    render(<StarRating rating={3} />)
    const wrapper = screen
      .getByLabelText('Rated 3 out of 5')
      .querySelector('[aria-hidden="true"]')
    expect(wrapper).not.toBeNull()
    expect(wrapper!.textContent).toBe('★★★★★')
  })

  it('renders the review count when provided', () => {
    render(<StarRating rating={5} count={142} />)
    expect(screen.getByText('(142)')).toBeInTheDocument()
  })

  it('does not render a count when omitted', () => {
    render(<StarRating rating={5} />)
    expect(screen.queryByText('(0)')).not.toBeInTheDocument()
  })
})
