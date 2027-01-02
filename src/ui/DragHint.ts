import { useEffect, useRef, useState, type AnimationEvent, type RefObject } from 'react'
import { prefersReducedMotion } from '../lib/store'
import s from './DragHint.module.css'

/**
 * Shows, without words, that something can be dragged: the handle glows in copper and rides a little way in the directions that are open, again and again with a rest in between,
 * until it was really moved. A touch alone does not end it. Opening the screen again starts it again.
 * Shared by everything that is dragged. A new kind of control gives its root `ref` and `root`, calls `moved` when its value changes, and moves its handle with `translate: var(--ride)`.
 * The value never changes, so the picture never changes either.
 */
interface Control { show: (on: boolean) => void }
/** Before the first ride, when the screen has settled. */
const DELAY = 700
/** Between two rides. Nothing runs then, only the glow stays. */
const PAUSE = 2200
/** After the learner moved something: time to look at what it did, before another control asks for attention. */
const CALM = 3000

/* One at a time on the whole screen. In view and not moved yet, in turn. */
const waiting: Control[] = []
let shown: Control | undefined, timer = 0
function next(ms: number) {
  clearTimeout(timer)
  if (!shown && waiting.length) timer = window.setTimeout(() => { shown = waiting[0]; shown?.show(true) }, ms)
}
function hush(ms: number, only?: Control) {
  if (only && shown !== only) return
  shown?.show(false)
  shown = undefined
  next(ms)
}
function leave(control: Control) {
  const at = waiting.indexOf(control)
  if (at >= 0) waiting.splice(at, 1)
  hush(DELAY, control)
}

/** `way`: where the handle can go, as seen on the screen. `off`: a check, where a direction would be a hint, or a control that is busy. */
export function useDragHint(way: 'left' | 'right' | 'both', off = false) {
  const ref = useRef<HTMLElement>(null)
  const done = useRef(false)
  const [hint, setHint] = useState<'move' | 'rest' | 'still'>()
  const [control] = useState<Control>(() => ({ show: (on) => setHint(on ? (prefersReducedMotion() ? 'still' : 'move') : undefined) }))
  useEffect(() => {
    if (off || done.current) return
    // Only while it is really in view, clear of the bars. Out of sight nothing runs.
    const watch = new IntersectionObserver((all) => {
      if (!all[all.length - 1].isIntersecting) leave(control)
      else if (!done.current && !waiting.includes(control)) { waiting.push(control); next(DELAY) }
    }, { threshold: 0.9, rootMargin: '-56px 0px -72px' })
    watch.observe(ref.current!)
    return () => { watch.disconnect(); leave(control) }
  }, [control, off])
  useEffect(() => {
    if (hint !== 'rest') return
    const again = setTimeout(() => setHint('move'), PAUSE)
    return () => clearTimeout(again)
  }, [hint])
  return {
    /** The value has changed, by hand or by key. */
    moved: () => {
      done.current = true
      leave(control)
      hush(CALM)
    },
    root: { 'data-hint': hint, 'data-way': way, onAnimationEnd: (e: AnimationEvent) => { if (e.target === e.currentTarget) setHint((now) => (now === 'move' ? 'rest' : now)) } },
    ref: ref as RefObject<never>,
    className: s.hint,
    grip: s.grip,
  }
}
