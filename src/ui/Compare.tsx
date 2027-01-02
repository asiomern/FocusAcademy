import type { ReactNode } from 'react'
import type { CompareSide } from '../content/types'
import type { ImageId } from '../content/images'
import { cx } from './cx'
import { useDragHint } from './DragHint'
import { useRemembered } from './Entry'
import { Photo } from './Photo'
import s from './Compare.module.css'

/** Two versions of one photo, made with CSS filters. */
export const Compare = ({ image, before, after }: { image: ImageId; before: CompareSide; after: CompareSide }) => (
  <CompareFrame beforeLabel={before.label} afterLabel={after.label}
    before={<Photo image={image} style={{ filter: before.filter }} />} after={<Photo image={image} style={{ filter: after.filter }} />} />
)

/** Any two pictures of the same scene with a divider to drag. A native range input keeps it usable by keyboard and screen readers. */
export function CompareFrame({ before, after, beforeLabel, afterLabel, onUse }: { before: ReactNode; after: ReactNode; beforeLabel: string; afterLabel: string; onUse?: () => void }) {
  const [at, setAt] = useRemembered('divider', 50)
  const hint = useDragHint('both')
  return (
    <div ref={hint.ref} {...hint.root} className={cx(s.compare, hint.className)} dir="ltr">
      {after}
      <div className={s.before} style={{ clipPath: `inset(0 calc(${100 - at}% - var(--ride)) 0 0)` }}>
        {before}
      </div>
      <span className={s.labelBefore} data-hidden={at < 24} dir="rtl">{beforeLabel}</span>
      <span className={s.labelAfter} data-hidden={at > 70} dir="rtl">{afterLabel}</span>
      <div className={s.divider} style={{ left: `${at}%` }} aria-hidden><i /></div>
      <input type="range" min={0} max={100} value={at} onChange={(e) => { hint.moved(); setAt(Number(e.target.value)); onUse?.() }}
        aria-label={`השוואה בין ${beforeLabel} לבין ${afterLabel}`} />
    </div>
  )
}
