import { useId } from 'react'
import { exactStop } from '../../lib/optics'
import s from './ApertureBlades.module.css'

const BLADES = 11
const R = 82

/** The aperture mechanism from the front. The opening is drawn to scale: its width follows 1/f. */
export function ApertureBlades({ value }: { value: number }) {
  const id = useId()
  const open = Math.SQRT2 / exactStop(value) // 1 at f/1.4
  const r = R * 0.94 * open
  const twist = open * 1.1
  const vertex = (i: number) => { const a = (i / BLADES) * Math.PI * 2 + twist; return [Math.cos(a) * r, Math.sin(a) * r] as const }
  const rim = (i: number) => { // where blade edge i, extended, meets the ring
    const [ax, ay] = vertex(i - 1), [bx, by] = vertex(i)
    const len = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / len, dy = (by - ay) / len, b = bx * dx + by * dy
    const t = -b + Math.sqrt(Math.max(0, b * b - (bx * bx + by * by - R * R)))
    return [bx + dx * t, by + dy * t] as const
  }
  const n = (p: readonly [number, number]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`
  const hole = `M${Array.from({ length: BLADES }, (_, i) => n(vertex(i))).join('L')}Z`
  return (
    <svg className={s.blades} viewBox="-104 -78 208 156" role="img" aria-label="להבי הצמצם">
      <defs>
        <radialGradient id={`${id}l`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}>
          <stop offset="0" stopColor="#fff6ea" /><stop offset=".55" stopColor="#ffdcb4" /><stop offset="1" stopColor="#dba274" />
        </radialGradient>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="104">
          <stop offset="0" stopColor="#dba274" stopOpacity={0.1 + open * 0.4} /><stop offset="1" stopColor="#dba274" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="scale(.84)">
        <circle r="92" className={s.barrel} /><circle r="87" className={s.thread} />
        <circle r={R} fill={`url(#${id}l)`} />
        {Array.from({ length: BLADES }, (_, i) => {
          const light = 17 + 9 * Math.cos((i / BLADES) * Math.PI * 2 + 2.2)
          return <path key={i} d={`M${n(vertex(i))}L${n(rim(i))}A${R} ${R} 0 0 1 ${n(rim(i + 1))}Z`} fill={`hsl(210 5% ${light.toFixed(1)}%)`} className={s.blade} />
        })}
        <path d={hole} className={s.edge} />
        <circle r={R} className={s.rim} />
      </g>
      <circle r="104" fill={`url(#${id}g)`} className={s.glow} />
    </svg>
  )
}
