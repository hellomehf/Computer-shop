import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="font-display text-[clamp(60px,15vw,140px)] leading-none text-orange drop-shadow-[6px_6px_0_var(--win-face-2)]">
        404
      </span>
      <span className="eyebrow mt-4">FATAL: LINK NOT FOUND</span>
      <h1 className="section-title mt-2">Page not found</h1>
      <p className="section-sub mb-6">
        The page you're looking for has been deleted, moved, or never existed. Error 404: FILE NOT
        FOUND.
      </p>
      <Link to="/">
        <Button variant="teal">Return to Home</Button>
      </Link>
    </div>
  )
}
