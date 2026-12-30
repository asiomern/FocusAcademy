import type { CSSProperties } from 'react'
import s from './FilmStrip.module.css'

/** Progress as a strip of film: exposed frames are behind, the framed one is now, the empty ones are still ahead. `at` equal to `total` means the whole roll is exposed. */
export function FilmStrip({ at, total, label }: { at: number; total: number; label: string }) {
  const done = at >= total
  return (
    <div className={s.strip} style={{ '--total': total, '--at': Math.min(at, total - 1), maxWidth: `${total * 4.5}rem` } as CSSProperties} role="progressbar" aria-label={label} aria-valuemin={1} aria-valuemax={total} aria-valuenow={Math.min(at + 1, total)} aria-valuetext={done ? 'כל השלבים הושלמו' : `שלב ${at + 1} מתוך ${total}`}>
      {Array.from({ length: total }, (_, i) => <i key={i} data-done={i < at} />)}
      {/* One viewfinder for the whole strip: it glides to the next frame instead of being drawn again. */}
      <b data-hidden={done} />
    </div>
  )
}
