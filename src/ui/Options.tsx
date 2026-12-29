import type { QuestionVisual as Visual } from '../content/types'
import { cx } from './cx'
import { QuestionVisual } from './lesson/QuestionVisual'
import s from './Options.module.css'

/** Answers to pick from, with or without pictures. `marks` is set only after the learner has checked. */
export function Options({ name, labelledBy, options, pictures, value, onChange, marks, disabled }: {
  name: string; labelledBy: string; options: string[]; pictures?: (Visual | undefined)[]; value?: number; onChange: (i: number) => void
  marks?: (('ok' | 'miss') | undefined)[]; disabled?: boolean
}) {
  const visual = pictures?.some(Boolean)
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={cx(s.options, visual && s.pair, visual && options.length === 3 && s.three)}>
      {options.map((option, i) => (
        <label key={option} className={cx(visual && s.visual)} data-mark={marks?.[i]}>
          <input type="radio" name={name} checked={value === i} disabled={disabled} onChange={() => onChange(i)} />
          {pictures?.[i] && <div className={s.picture}><QuestionVisual visual={pictures[i]} /></div>}
          <i aria-hidden /><bdi>{option}</bdi>
        </label>
      ))}
    </div>
  )
}
