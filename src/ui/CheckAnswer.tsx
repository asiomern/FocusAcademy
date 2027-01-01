import { useEffect, useRef, type RefObject } from 'react'
import { reveal } from '../lib/scroll'
import { Button } from './Button'

/**
 * Brings the next button into view after the learner has chosen, and never by itself: `picked` is anything that changes with every choice.
 * The question around it is marked with `data-ask`, so the chosen answer can stay in view too.
 */
export function useReveal(picked: unknown, ready: boolean): RefObject<HTMLDivElement | null> {
  const box = useRef<HTMLDivElement>(null)
  const last = useRef(picked)
  useEffect(() => {
    if (Object.is(last.current, picked)) return
    last.current = picked
    if (ready) reveal(box.current, [...(box.current?.closest('[data-ask]')?.querySelectorAll('label:has(input:checked), [aria-pressed="true"]') ?? [])].at(-1))
  }, [picked, ready])
  return box
}

/** The button under every question with answers to choose from. Nothing is checked until it is pressed, and the choice can still change. */
export function CheckAnswer({ picked, ready, onCheck, children = 'לבדוק את התשובה', className }: { picked: unknown; ready: boolean; onCheck: () => void; children?: string; className?: string }) {
  const box = useReveal(picked, ready)
  return <div ref={box} className={className}><Button wide disabled={!ready} onClick={onCheck}>{children}</Button></div>
}
