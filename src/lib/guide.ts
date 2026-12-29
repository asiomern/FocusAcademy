import { useSyncExternalStore } from 'react'
import { useStore } from './store'

/** The voice of the guide: the learner's name, and whether they are back after a break. Every line is written in advance. */

export const useName = () => useStore().name.trim().replace(/\s+/g, ' ')

/** ", name" that keeps its direction inside a Hebrew sentence, or nothing. */
const called = (name: string) => (name ? `, \u2068${name}\u2069` : '')

/** Fills {name} everywhere in a piece of content. */
export const personal = <T,>(content: T, name: string): T =>
  JSON.parse(JSON.stringify(content), (_, value: unknown) => (typeof value === 'string' ? value.replaceAll('{name}', () => called(name)) : value)) as T

export function greeting({ name, returning, caughtUp, resuming, started }: { name: string; returning: boolean; caughtUp: boolean; resuming: boolean; started: boolean }) {
  const hello = returning ? `כיף שחזרת${called(name)}! ` : ''
  if (caughtUp) return `${hello}עברנו על כל מה שמוכן. אפשר לחזור על`
  if (resuming) return returning ? `${hello}ממשיכים מאיפה שעצרנו?` : 'כאן עצרנו'
  if (started) return `${hello}השיעור הבא שלנו`
  return 'מתחילים מכאן'
}

/** A break is six hours or more. Kept apart from the progress, so leaving one tab never overwrites what another tab saved. */
const SEEN = 'focus-academy:seen'
const BREAK = 6 * 60 * 60 * 1000
let returning = false
const listeners = new Set<() => void>()

function leave() {
  try { localStorage.setItem(SEEN, String(Date.now())) } catch { /* Nothing is saved in private browsing. */ }
}
function arrive() {
  try {
    const seen = Number(localStorage.getItem(SEEN))
    if (seen > 0 && Date.now() - seen >= BREAK) returning = true
  } catch { /* Treated as a first visit. */ }
  leave()
  listeners.forEach((notify) => notify())
}
arrive()
document.addEventListener('visibilitychange', () => (document.hidden ? leave() : arrive()))

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const useReturning = () => useSyncExternalStore(subscribe, () => returning)
/** Once learning goes on, the greeting has done its job. */
export const settle = () => { returning = false }
export const hello = (text: string, name: string) => text + called(name)
