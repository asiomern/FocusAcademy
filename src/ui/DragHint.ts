import { useState } from 'react'
import { cx } from './cx'
import s from './DragHint.module.css'

/**
 * Shows, without words, that something can be dragged: the round handle glows and sways a few pixels to both sides, without a pause and without an end, until it is touched.
 * Then it is quiet for the rest of this visit. Opening the screen again builds it again, so it starts again (see Entry.tsx).
 * Only the drawn handle moves, and always to both sides alike: the value and the picture stay, and nothing tells which way is right. The browser does all of it, with no clock here.
 * A new kind of control spreads `root`, puts `grip` on its handle (`sway` on a handle with a look of its own), and calls `touch` at the first touch or key.
 */
export function useDragHint(/** Locked, or moving by itself right now. */ off = false) {
  const [touched, setTouched] = useState(false)
  return {
    touch: () => setTouched(true),
    root: { 'data-hint': off || touched ? undefined : 'on' },
    grip: cx(s.grip, s.sway),
    sway: s.sway,
  }
}
