import s from './FilmStrip.module.css'

/** Progress as a strip of film: exposed frames are behind, the framed one is now, the empty ones are still ahead. */
export function FilmStrip({ at, total, label }: { at: number; total: number; label: string }) {
  return (
    <div className={s.strip} style={{ maxWidth: `${total * 4.5}rem` }} role="progressbar" aria-label={label} aria-valuemin={1} aria-valuemax={total} aria-valuenow={at + 1} aria-valuetext={`שלב ${at + 1} מתוך ${total}`}>
      {Array.from({ length: total }, (_, i) => <i key={i} data-state={i < at ? 'done' : i === at ? 'now' : 'ahead'} />)}
    </div>
  )
}
