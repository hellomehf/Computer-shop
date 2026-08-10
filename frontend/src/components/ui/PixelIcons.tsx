import type { ReactNode } from 'react'

export interface PixelIconProps {
  size?: number
  className?: string
}

interface PixelIconBaseProps extends PixelIconProps {
  viewBox: string
  children: ReactNode
}

function PixelIconBase({
  size = 14,
  className,
  viewBox,
  children,
}: PixelIconBaseProps) {
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  )
}

export function PixelMonitorIcon({ size = 22, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 12 12" size={size} className={className}>
      <rect x="0" y="0" width="12" height="2" />
      <rect x="0" y="0" width="2" height="10" />
      <rect x="10" y="0" width="2" height="10" />
      <rect x="2" y="8" width="8" height="2" />
      <rect x="4" y="10" width="4" height="2" />
      <rect x="2" y="2" width="8" height="6" fill="var(--cream)" />
    </PixelIconBase>
  )
}

export function PixelMenuIcon({ size = 16, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 11 11" size={size} className={className}>
      <rect x="0" y="0" width="11" height="2" />
      <rect x="0" y="4" width="11" height="2" />
      <rect x="0" y="8" width="11" height="2" />
    </PixelIconBase>
  )
}

export function PixelSearchIcon({ size = 16, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 11 11" size={size} className={className}>
      <rect x="2" y="1" width="5" height="2" />
      <rect x="1" y="2" width="2" height="5" />
      <rect x="7" y="2" width="2" height="5" />
      <rect x="2" y="7" width="5" height="2" />
      <rect x="3" y="3" width="4" height="4" fill="var(--bg-dark)" />
      <rect x="7" y="7" width="1" height="1" />
      <rect x="8" y="8" width="1" height="1" />
      <rect x="9" y="9" width="1" height="1" />
      <rect x="10" y="10" width="1" height="1" />
    </PixelIconBase>
  )
}

export function PixelHeartIcon({ size = 16, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 11 11" size={size} className={className}>
      <rect x="2" y="0" width="2" height="1" />
      <rect x="5" y="0" width="2" height="1" />
      <rect x="1" y="1" width="7" height="1" />
      <rect x="1" y="2" width="7" height="1" />
      <rect x="2" y="3" width="5" height="1" />
      <rect x="3" y="4" width="3" height="1" />
      <rect x="4" y="5" width="1" height="1" />
    </PixelIconBase>
  )
}

export function PixelCartIcon({ size = 16, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 12 12" size={size} className={className}>
      <rect x="3" y="0" width="6" height="1" />
      <rect x="2" y="2" width="8" height="1" />
      <rect x="1" y="3" width="10" height="5" />
      <rect x="2" y="8" width="2" height="2" />
      <rect x="8" y="8" width="2" height="2" />
    </PixelIconBase>
  )
}

export function PixelUserIcon({ size = 16, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 11 11" size={size} className={className}>
      <rect x="3" y="0" width="4" height="1" />
      <rect x="2" y="1" width="6" height="3" />
      <rect x="1" y="5" width="8" height="6" />
    </PixelIconBase>
  )
}

export function PixelBagIcon({ size = 16, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 11 11" size={size} className={className}>
      <rect x="4" y="0" width="3" height="1" />
      <rect x="4" y="1" width="1" height="1" />
      <rect x="6" y="1" width="1" height="1" />
      <rect x="2" y="2" width="7" height="8" />
    </PixelIconBase>
  )
}

export function PixelFolderIcon({ size = 16, className }: PixelIconProps) {
  return (
    <PixelIconBase viewBox="0 0 11 11" size={size} className={className}>
      <rect x="0" y="2" width="5" height="2" />
      <rect x="0" y="3" width="11" height="6" />
    </PixelIconBase>
  )
}
