import type { ReactNode } from 'react'
import type { Marker } from '../../content/types'
import { cx } from '../cx'
import s from './Marked.module.css'

/** A photo with one spotlight, or several numbered markers. Markers are in percent of the uncropped 4:3 photo. */
export function Marked({ children, markers = [] }: { children: ReactNode; markers?: Marker[] }) {
  const many = markers.length > 1
  return (
    <div className={s.box}>
      {children}
      {markers.map((m, i) => <i key={`${m.x} ${m.y}`} className={cx(s.marker, many && s.numbered)} style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.size}%` }} aria-hidden>{many && <b>{i + 1}</b>}</i>)}
    </div>
  )
}
