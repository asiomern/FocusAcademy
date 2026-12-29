import type { ReactNode } from 'react'
import { Icon } from '../Icon'
import s from './StepFrame.module.css'

interface Props {
  title: string
  /** What to do. Always comes before any explanation. */
  action?: string
  stage: ReactNode
  controls?: ReactNode
  /** Short explanation of what is on screen right now. */
  note?: ReactNode
  /** Appears once the learner has acted. */
  principle?: string
  revealed?: boolean
  caption?: ReactNode
  children?: ReactNode
}

/** The shared layout of a teaching step: act, see, short explanation, principle. */
export function StepFrame({ title, action, stage, controls, note, principle, revealed, caption, children }: Props) {
  return (
    <div className={s.step}>
      <header className={s.head}>
        <h2 tabIndex={-1} data-step-title>{title}</h2>
        {action && <p>{action}</p>}
      </header>
      <div className={s.stage}>{stage}{controls}</div>
      <div className={s.side}>
        {note && <div className={s.note} aria-live="polite">{note}</div>}
        {children}
        {principle && revealed && <p className={s.principle} role="status"><Icon name="check" size={22} /><span>{principle}</span></p>}
      </div>
      {caption && <div className={s.caption}>{caption}</div>}
    </div>
  )
}
