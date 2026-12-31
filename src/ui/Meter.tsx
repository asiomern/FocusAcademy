import s from './Meter.module.css'

/** With `ready`, a paler part shows how much of the whole can already be learned. */
export function Meter({ done, ready, total, label }: { done: number; ready?: number; total: number; label: string }) {
  const share = (n: number) => ({ transform: `scaleX(${total ? n / total : 0})` })
  return (
    <div className={s.meter} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      {ready !== undefined && <i className={s.ready} style={share(ready)} />}
      <i style={share(done)} />
    </div>
  )
}
