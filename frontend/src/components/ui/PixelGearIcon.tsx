export interface PixelGearIconProps {
  size?: number
  className?: string
}

export function PixelGearIcon({ size = 14, className }: PixelGearIconProps) {
  return (
    <svg
      viewBox="0 0 11 11"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="0" width="3" height="2" fill="currentColor" />
      <rect x="4" y="9" width="3" height="2" fill="currentColor" />
      <rect x="0" y="4" width="2" height="3" fill="currentColor" />
      <rect x="9" y="4" width="2" height="3" fill="currentColor" />
      <rect x="1" y="1" width="9" height="9" fill="currentColor" />
      <rect x="4" y="4" width="3" height="3" fill="var(--bg-dark)" />
    </svg>
  )
}
