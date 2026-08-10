import type { LinkProps } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/Button'

type ButtonLinkProps = LinkProps & {
  variant?: Parameters<typeof buttonStyles>[0]
  size?: Parameters<typeof buttonStyles>[1]
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyles(variant, size, className)} {...props}>
      {children}
    </Link>
  )
}
