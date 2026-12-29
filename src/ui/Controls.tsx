import { useId } from 'react'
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

export function Switch({ label, detail, checked, onChange }: { label: string; detail?: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={s.switch}>
      <span><span>{label}</span>{detail && <small>{detail}</small>}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /><i aria-hidden />
    </label>
  )
}
