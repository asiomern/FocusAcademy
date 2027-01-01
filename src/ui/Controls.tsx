import { useId, type CSSProperties } from 'react'
import { cx } from './cx'
import { useDragHint } from './DragHint'
import s from './Controls.module.css'

export function Segmented<T extends string | number>({ label, options, value, onChange, hideLabel }: {
  label: string; options: { value: T; label: string }[]; value: T; onChange: (value: T) => void; hideLabel?: boolean
}) {
  const name = useId()
  return (
    <fieldset className={s.field}>
      <legend className={hideLabel ? 'sr-only' : undefined}>{label}</legend>
      <div className={s.segments}>
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} /><span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * A plain slider with words at its ends, for ideas that have no numbers yet. In Hebrew the low end is on the right.
 * The native input does the work and lies invisible over the drawn handle. `check`: in a question the handle does not show a direction, which could pass for a hint.
 */
export function Slide({ label, low, high, value, max, onChange, check }: { label: string; low: string; high: string; value: number; max: number; onChange: (value: number) => void; check?: boolean }) {
  const hint = useDragHint('slide', value === 0 ? 'left' : value === max ? 'right' : 'both', check)
  return (
    <label className={s.slide}>
      <span>{label}</span>
      <span ref={hint.ref} className={cx(s.rail, hint.className)} {...hint.root} style={{ '--at': value / max } as CSSProperties}>
        <input type="range" min={0} max={max} step={1} value={value} onPointerDown={hint.use} onChange={(e) => { hint.use(); onChange(Number(e.target.value)) }} aria-valuetext={value === 0 ? low : value === max ? high : `${value + 1} מתוך ${max + 1}`} />
        <i className={s.line} aria-hidden /><b className={cx(s.knob, hint.grip)} aria-hidden />
      </span>
      <span className={s.ends} aria-hidden><span>{low}</span><span>{high}</span></span>
    </label>
  )
}

export function Field({ label, detail, value, onChange, maxLength, placeholder }: { label: string; detail?: string; value: string; onChange: (value: string) => void; maxLength?: number; placeholder?: string }) {
  const id = useId()
  return (
    <div className={s.text}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" dir="auto" autoComplete="given-name" enterKeyHint="done" value={value} onChange={(e) => onChange(e.target.value)} maxLength={maxLength} placeholder={placeholder} aria-describedby={detail && `${id}-detail`} />
      {detail && <small id={`${id}-detail`}>{detail}</small>}
    </div>
  )
}

export function Switch({ label, detail, checked, onChange }: { label: string; detail?: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={s.switch}>
      <span><span>{label}</span>{detail && <small>{detail}</small>}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /><i aria-hidden />
    </label>
  )
}
