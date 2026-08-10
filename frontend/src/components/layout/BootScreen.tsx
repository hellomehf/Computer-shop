import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

const BOOT_STEPS = [
  'LOADING PIXELTECH OS…',
  'CHECKING CART RAM…',
  'MOUNTING CATALOG.DRV…',
  'ESTABLISHING DIAL-UP…',
  'READY.',
]

export function BootScreen() {
  const [progress, setProgress] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const started = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - started
      const pct = Math.min(100, (elapsed / 1600) * 100)
      setProgress(pct)
      if (pct < 100) {
        raf = requestAnimationFrame(tick)
      } else {
        window.setTimeout(() => setHidden(true), 350)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const stepIndex = Math.min(
    BOOT_STEPS.length - 1,
    Math.floor((progress / 100) * BOOT_STEPS.length),
  )

  if (gone) return null

  return (
    <div
      className={cn('boot-screen', hidden && 'hide')}
      aria-hidden="true"
      onAnimationEnd={() => setGone(true)}
    >
      <div
        className="font-display text-sm text-yellow [text-shadow:2px_2px_0_#000]"
      >
        PIXELTECH OS
      </div>
      <div className="boot-bar-track h-[18px] w-[280px] border-2 border-cream bg-black">
        <div
          className="h-full bg-teal transition-[width] duration-150 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="boot-text font-display text-[11px] text-cream">
        {BOOT_STEPS[stepIndex]}
        <span className="blinking-cursor" />
      </div>
    </div>
  )
}
