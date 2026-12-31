import { useSyncExternalStore } from 'react'
import { useStore } from './store'

/** The voice of the guide: the learner's name, and whether they are back after a break. Every line is written in advance. */

export const useName = () => useStore().name.trim().replace(/\s+/g, ' ')

/** ", name" that keeps its direction inside a Hebrew sentence, or nothing. */
const called = (name: string) => (name ? `, \u2068${name}\u2069` : '')

/** Fills {name} everywhere in a piece of content. */
export const personal = <T,>(content: T, name: string): T =>
  JSON.parse(JSON.stringify(content), (_, value: unknown) => (typeof value === 'string' ? value.replaceAll('{name}', () => called(name)) : value)) as T

/** The greeting on the home screen, by the hour or after a break. */
export function greeting(name: string, returning: boolean, hour = new Date().getHours()) {
  if (returning) return `כיף שחזרת${called(name)}!`
  return `${hour >= 5 && hour < 12 ? 'בוקר טוב' : hour >= 12 && hour < 17 ? 'צהריים טובים' : 'ערב טוב'}${called(name)}`
}

/** What comes before the lesson that waits. */
export const invitation = ({ caughtUp, beside, resuming, started }: { caughtUp: boolean; beside: boolean; resuming: boolean; started: boolean }) =>
  caughtUp ? 'עברנו על כל מה שמוכן. אפשר תמיד לחזור.' : beside ? 'עברנו על מה שמוכן לפי הסדר. בינתיים, אפשר להעמיק.' : resuming ? 'ממשיכים מאיפה שעצרנו?' : started ? 'השיעור הבא שלנו כבר מחכה.' : 'השיעור הראשון שלנו מתחיל כאן.'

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

/** Counting lessons in words. Finished, ready and planned are always said apart, so a longer course never looks like lost progress. */
export const lessonCount = (n: number) => (n === 1 ? 'שיעור אחד' : `${n} שיעורים`)
/** What can be learned today, and what is still being written. */
export const readiness = ({ ready, total }: { ready: number; total: number }) =>
  ready === 0 ? 'כל השיעורים בהכנה' : ready === total ? 'כל השיעורים מוכנים' : `${ready === 1 ? 'שיעור אחד מוכן' : `${ready} מוכנים`}, ${total - ready} בהכנה`
export const finished = (done: number) => (done === 1 ? 'הושלם שיעור אחד' : `הושלמו ${done} שיעורים`)
