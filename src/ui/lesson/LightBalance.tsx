import type { ReactNode } from 'react'
import s from './LightBalance.module.css'

const TARGET = 21

/**
 * Exposure as doublings: scene light, opening and time fill the same row up to one line.
 * Closing the opening by a stop removes one block, and the camera returns it as time.
 */
export function LightBalance({ light, position, children }: { light: number; position: number; /** Why the time is what it is now. */ children: ReactNode }) {
  const opening = 7 - position
  const time = Math.max(0, TARGET - light - opening)
  const over = light + opening > TARGET
  const blocks = [...Array(light).fill('light'), ...Array(opening).fill('opening'), ...Array(time).fill('time')] as string[]
  return (
    <div className={s.balance}>
      <div className={s.blocks} role="img" aria-label={`אור במקום ${light} משבצות, פתח ${opening}, זמן ${time}. ${over ? 'יותר מדי אור' : 'החשיפה מתאימה'}`}>
        {blocks.map((kind, i) => <i key={i} data-kind={i >= TARGET ? 'over' : kind} />)}
      </div>
      <ul aria-hidden><li data-kind="light">האור במקום</li><li data-kind="opening">הפתח שבחרתם</li><li data-kind="time">הזמן שהמצלמה קבעה</li><li>כל משבצת מכפילה את האור</li></ul>
      <p aria-live="polite">{children}</p>
    </div>
  )
}
