import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'

const { post } = vi.hoisted(() => ({ post: vi.fn() }))

vi.mock('@/lib/api', () => ({
  default: { post: (...args: unknown[]) => post(...args) },
  extractApiError: (err: { message: string }) => ({
    message: err.message,
    errors: undefined,
  }),
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <ForgotPasswordPage />
    </MemoryRouter>,
  )
}

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    post.mockReset()
  })

  it('submits the email to the forgot-password endpoint', async () => {
    const user = userEvent.setup()
    post.mockResolvedValue({ data: {} })
    renderPage()

    await user.type(screen.getByLabelText('EMAIL'), 'jamie@pixeltech.dev')
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }))

    expect(post).toHaveBeenCalledWith('/auth/forgot-password', {
      email: 'jamie@pixeltech.dev',
    })
  })

  it('shows a confirmation message after a successful request', async () => {
    const user = userEvent.setup()
    post.mockResolvedValue({ data: {} })
    renderPage()

    await user.type(screen.getByLabelText('EMAIL'), 'jamie@pixeltech.dev')
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }))

    expect(
      await screen.findByText(/reset link is on its way/i),
    ).toBeInTheDocument()
  })

  it('surfaces an error when the request fails', async () => {
    const user = userEvent.setup()
    post.mockRejectedValue({ message: 'Server unavailable.' })
    renderPage()

    await user.type(screen.getByLabelText('EMAIL'), 'jamie@pixeltech.dev')
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }))

    expect(await screen.findByText('! Server unavailable.')).toBeInTheDocument()
  })
})
