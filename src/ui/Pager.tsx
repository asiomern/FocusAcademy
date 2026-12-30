import type { ReactNode } from 'react'
import { cx } from './cx'
import s from './Pager.module.css'

/** The one place that decides where moving buttons sit: back on the right, forward on the left, skipping apart from both. */
export function Pager({ label, back, forward, skip, plain }: { label: string; back?: ReactNode; forward?: ReactNode; skip?: ReactNode; /** Without the line above. */ plain?: boolean }) {
  return (
    <nav className={cx(s.pager, !plain && s.line)} aria-label={label}>
      <div className={s.row}>
        {back && <div className={s.back}>{back}</div>}
        {forward && <div className={s.forward}>{forward}</div>}
      </div>
      {skip && <div className={s.skip}>{skip}</div>}
    </nav>
  )
}
