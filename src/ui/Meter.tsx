import s from './Meter.module.css'

export function Meter({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className={s.meter} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <i style={{ transform: `scaleX(${total ? done / total : 0})` }} />
    </div>
  )
}
