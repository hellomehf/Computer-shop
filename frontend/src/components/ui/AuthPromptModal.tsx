import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useUI } from '@/contexts/UIState'

export function AuthPromptModal() {
  const navigate = useNavigate()
  const { authPromptOpen, closeAuthPrompt } = useUI()

  const go = (path: string) => {
    closeAuthPrompt()
    navigate(path)
  }

  return (
    <Modal open={authPromptOpen} onClose={closeAuthPrompt} title="LOGIN REQUIRED">
      <div className="grid gap-4">
        <p className="m-0 text-sm leading-relaxed text-cream">
          Log in or sign up to save items to your wishlist.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => go('/login')}>
            Log In
          </Button>
          <Button variant="secondary" size="sm" onClick={() => go('/register')}>
            Sign Up
          </Button>
          <Button variant="ghost" size="sm" onClick={closeAuthPrompt}>
            Maybe Later
          </Button>
        </div>
      </div>
    </Modal>
  )
}
