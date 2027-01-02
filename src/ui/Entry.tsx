import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'

/**
 * One visit to a screen, or to a screen inside it such as a step. Everything that moves is built again with it, so coming back looks like the first time.
 * What was learned is not part of that: it is kept here by name, and returns as it was.
 *
 *   useRemembered  like useState, for anything the learner did: an answer, a goal, the place of a slider. It returns when they come back.
 *   useState       for what belongs to the eye alone. It starts over.
 *   useNews        whether this part appeared because something has just happened. What was here when the screen opened is not news: no cheer, no scroll.
 *
 * `Shell` opens one for every screen. A screen with steps of its own opens another for each, with a `key`, so that it is built again.
 */
const memory = new Map<string, unknown>()
/** With the progress itself. */
export const forget = () => memory.clear()

const Visit = createContext<{ name: string; settled: RefObject<boolean> }>({ name: '', settled: { current: true } })

/** `news`: the screen itself opens because of an achievement, so its first sight is the moment to celebrate. */
export function Entry({ name, news = false, children }: { name: string | number; news?: boolean; children: ReactNode }) {
  const parent = useContext(Visit).name
  const settled = useRef(news)
  useEffect(() => { settled.current = true }, [])
  const visit = useMemo(() => ({ name: `${parent}/${name}`, settled }), [parent, name])
  return <Visit value={visit}>{children}</Visit>
}

export function useNews() {
  const { settled } = useContext(Visit)
  const [news] = useState(() => settled.current)
  return news
}

/** `slot` is unique inside the screen. Kept until the app is opened again or the progress is reset. */
export function useRemembered<T>(slot: string, initial: T) {
  const key = `${useContext(Visit).name}#${slot}`
  const [value, setValue] = useState(() => (memory.has(key) ? (memory.get(key) as T) : initial))
  const set = useCallback((next: T) => { memory.set(key, next); setValue(next) }, [key])
  return [value, set] as const
}
