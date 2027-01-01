import { useEffect, useRef, useState, type AnimationEvent, type RefObject } from 'react'
import { prefersReducedMotion } from '../lib/store'
import s from './DragHint.module.css'

/**
 * Shows, without words, that something can be dragged: the handle glows in copper and rides a little way in the directions that are open.
 * Shared by everything that is dragged. A new kind of control adds its name to `Kind`, gives its root `ref` and `root`, and moves its handle with `translate: var(--ride)`.
 * The value never changes, so the picture never changes either.
 */
type Kind = 'slide' | 'ring' | 'compare'

/* For this visit. Whoever has dragged one slider knows all of them. */
const used = new Set<Kind>()
const plays = new Map<Kind, number>()
const MOST = 2
const DELAY = 700
/** One at a time on the whole screen. */
let stopShown: (() => void) | undefined

/** `way`: where the handle can go, as seen on the screen. `off`: a check, where a direction would be a hint, or a control that is busy. */
export function useDragHint(kind: Kind, way: 'left' | 'right' | 'both', off = false) {
  const ref = useRef<HTMLElement>(null)
  const [hint, setHint] = useState<'move' | 'still'>()
  const stop = useRef<(() => void) | undefined>(undefined)
  useEffect(() => {
    if (off || used.has(kind)) return
    let timer = 0
    const start = () => {
      const still = prefersReducedMotion(), count = plays.get(kind) ?? 0
      if (used.has(kind) || stopShown || (!still && count >= MOST)) return
      plays.set(kind, count + 1)
      stop.current = stopShown = () => { stop.current = stopShown = undefined; setHint(undefined) }
      setHint(still ? 'still' : 'move')
    }
    // Only when it is really in view, clear of the bars, and the screen has settled.
    const watch = new IntersectionObserver((all) => {
      clearTimeout(timer)
      if (all[all.length - 1].isIntersecting) timer = window.setTimeout(() => { watch.disconnect(); start() }, DELAY)
    }, { threshold: 0.9, rootMargin: '-56px 0px -72px' })
    watch.observe(ref.current!)
    return () => { watch.disconnect(); clearTimeout(timer); stop.current?.() }
  }, [kind, off])
  return {
    /** The first touch ends it at once, here and everywhere. */
    use: () => { used.add(kind); stopShown?.() },
    root: { 'data-hint': hint, 'data-way': way, onAnimationEnd: (e: AnimationEvent) => { if (e.target === e.currentTarget) stop.current?.() } },
    ref: ref as RefObject<never>,
    className: s.hint,
    grip: s.grip,
  }
}
