import type { ReactNode } from 'react'
import { Success } from '../Feedback'
import s from './StepFrame.module.css'

interface Props {
  title: string
  /** What to do. Always comes before any explanation. */
  action?: string
  /** The goal, shown before the control that reaches it. */
  task?: ReactNode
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
export function StepFrame({ title, action, task, stage, controls, note, principle, revealed, caption, children }: Props) {
  return (
    <div className={s.step}>
      <header className={s.head}>
        <h2 tabIndex={-1} data-step-title>{title}</h2>
        {action && <p>{action}</p>}
        {task}
      </header>
      <div className={s.stage}>{stage}{controls}</div>
      <div className={s.side}>
        {note && <div className={s.note} aria-live="polite">{note}</div>}
        {children}
        {principle && <div role="status">{revealed && <Success cue="goals">{principle}</Success>}</div>}
      </div>
      {caption && <div className={s.caption}>{caption}</div>}
    </div>
  )
}
