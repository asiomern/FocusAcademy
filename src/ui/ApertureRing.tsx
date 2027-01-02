import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cx } from './cx'
import { useDragHint } from './DragHint'
import s from './ApertureRing.module.css'

const STEP = 21 // degrees of barrel between two full stops

interface Props {
  stops: number[]
  /** Position along `stops`; fractions are between two stops. */
  value: number
  onChange: (value: number) => void
  /** Turning by itself right now, so it is not the moment to show how. */
  busy?: boolean
}

/** The engraved aperture ring of a lens, seen from the side. Drag it, or use the arrow keys. */
export function ApertureRing({ stops, value, onChange, busy }: Props) {
  const drag = useRef<{ x: number; value: number; width: number; moved: boolean } | null>(null)
  const [dragging, setDragging] = useState(false)
  const max = stops.length - 1
  const hint = useDragHint(value <= 0 ? 'right' : value >= max ? 'left' : 'both', busy)
  const clamp = (n: number) => Math.min(max, Math.max(0, n))
  const turn = (next: number) => { if (next !== value) hint.moved(); onChange(next) }
  const nearest = stops[Math.round(clamp(value))]

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, value, width: e.currentTarget.clientWidth, moved: false }
    setDragging(true)
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true
    if (d.moved) turn(clamp(d.value + ((e.clientX - d.x) / d.width) * 6))
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    setDragging(false)
    if (d.moved) return onChange(Math.round(clamp(value)))
    // A tap moves the ring one stop towards the side that was tapped.
    const box = e.currentTarget.getBoundingClientRect()
    const off = e.clientX - (box.left + box.width / 2)
    if (Math.abs(off) > 24) turn(clamp(Math.round(value) + (off < 0 ? 1 : -1)))
  }
  const cancel = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    onChange(Math.round(clamp(value)))
  }
  const key = (e: KeyboardEvent) => {
    const at = Math.round(value)
    const next = { ArrowUp: at + 1, ArrowRight: at + 1, ArrowDown: at - 1, ArrowLeft: at - 1, Home: 0, End: max }[e.key]
    if (next === undefined) return
    e.preventDefault()
    turn(clamp(next))
  }
  const place = (index: number) => {
    const angle = ((value - index) * STEP * Math.PI) / 180
    const depth = Math.cos(angle)
    return {
      left: `${50 + Math.sin(angle) * 52}%`,
      opacity: Math.abs(angle) > 1.45 ? 0 : Math.max(0, depth) ** 1.4,
      transform: `translateX(-50%) scaleX(${Math.max(0, depth).toFixed(3)})`,
    }
  }

  return (
    <div
      ref={hint.ref} {...hint.root} className={cx(s.ring, hint.className)} dir="ltr" role="slider" tabIndex={0} data-dragging={dragging}
      aria-label="טבעת צמצם" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)} aria-valuetext={`f/${nearest}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onKeyDown={key}
    >
      <div className={s.knurl} aria-hidden>
        {Array.from({ length: 57 }, (_, i) => <i key={i} style={place((i - 14) / 4)} />)}
      </div>
      <div className={s.scale} aria-hidden>
        {stops.map((stop, i) => <span key={stop} data-active={Math.round(value) === i} style={place(i)}>{stop}</span>)}
      </div>
      <div className={s.index} aria-hidden />
      <b className={cx(s.touch, hint.grip)} aria-hidden />
    </div>
  )
}
