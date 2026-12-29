import { useState } from 'react'
import type { CompareSide } from '../content/types'
import type { ImageId } from '../content/images'
import { Photo } from './Photo'
import s from './Compare.module.css'

/** Two versions of one photo with a divider to drag. A native range input keeps it usable by keyboard and screen readers. */
export function Compare({ image, before, after }: { image: ImageId; before: CompareSide; after: CompareSide }) {
  const [at, setAt] = useState(50)
  return (
    <div className={s.compare} dir="ltr">
      <Photo image={image} style={{ filter: after.filter }} />
      <div className={s.before} style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
        <Photo image={image} style={{ filter: before.filter }} />
      </div>
      <span className={s.labelBefore} data-hidden={at < 24} dir="rtl">{before.label}</span>
      <span className={s.labelAfter} data-hidden={at > 70} dir="rtl">{after.label}</span>
      <div className={s.divider} style={{ left: `${at}%` }} aria-hidden><i /></div>
      <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))}
        aria-label={`השוואה בין ${before.label} לבין ${after.label}`} />
    </div>
  )
}
