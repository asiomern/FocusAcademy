import { useEffect, useId, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/store'
import s from './Iris.module.css'

const BLADES = 11 // the FE 85mm GM really has 11 aperture blades
const R = 48

/** The blades and the opening between them, inside a circle of 48. Also drawn on covers that are still missing. */
export function irisShape(open: number) {
  const r = 5 + open * 39
  const twist = open * 0.9
  const at = (i: number) => {
    const a = (i / BLADES) * Math.PI * 2 + twist
    return [Math.cos(a) * r, Math.sin(a) * r] as const
  }
  const points = Array.from({ length: BLADES }, (_, i) => at(i))
  // Each blade edge continues along one side of the opening until it meets the ring.
  const edges = points.map(([x, y], i) => {
    const [px, py] = at(i - 1)
    const len = Math.hypot(x - px, y - py) || 1
    const dx = (x - px) / len, dy = (y - py) / len
    const b = x * dx + y * dy
    const t = -b + Math.sqrt(Math.max(0, b * b - (x * x + y * y - R * R)))
    return `M${px.toFixed(2)} ${py.toFixed(2)}L${(x + dx * t).toFixed(2)} ${(y + dy * t).toFixed(2)}`
  })
  const hole = `M${points.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L')}Z`
  return { hole, edges: edges.join('') }
}

/** Progress shown as a lens aperture: it opens as the ratio grows from 0 to 1. */
export function Iris({ ratio, label, size = 120 }: { ratio: number; label: string; size?: number }) {
  const [open, setOpen] = useState(() => (prefersReducedMotion() ? ratio : 0))
  const current = useRef(open)
  const light = useId()

  useEffect(() => {
    if (prefersReducedMotion()) { current.current = ratio; setOpen(ratio); return }
    const from = current.current, start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, now - start) / 900)
      current.current = from + (ratio - from) * (1 - (1 - t) ** 3)
      setOpen(current.current)
      if (t < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [ratio])

  const { hole, edges } = irisShape(open)
  return (
    <svg className={s.iris} viewBox="-52 -52 104 104" role="img" aria-label={label} style={{ width: `${size / 16}rem` }}>
      <radialGradient id={light} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={R}>
        <stop offset="0" className={s.core} /><stop offset="1" className={s.edge} />
      </radialGradient>
      <circle r={R} className={s.blades} />
      <path d={edges} className={s.lines} />
      <path d={hole} fill={`url(#${light})`} />
      <circle r={R + 1.5} className={s.ring} />
    </svg>
  )
}
