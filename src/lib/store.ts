import { useSyncExternalStore } from 'react'
import { nextCopy, reconcile, sumOf, together, type Copy, type Found, type Kept, type Seen, type Stamp } from './safety'

/**
 * Everything the app remembers, kept in this browser only.
 *
 * Never rename the key or change what a saved id means: learners would lose what they did. New information is added as a new field.
 * - Several tabs: every change starts from what is saved at that moment, never from what this tab remembers, and other tabs are told.
 * - Damaged data: each field is checked on its own, so one bad value never costs the others. What was damaged is taken from the second copy.
 * - A tab that still runs the version before this one: see `safety.ts`.
 */
export interface QuizResult { quizId: string; correct: number; total: number; at: number }
export interface AppState {
  /** What the learner asked to be called. Empty when they preferred not to say. */
  name: string
  /** The introduction was finished or skipped. */
  met: boolean
  cameraId: string
  lensId: string
  completedLessons: string[]
  /** The step reached in each full lesson. */
  lessonSteps: Record<string, number>
  /** Opening films that were already watched or skipped. They play by themselves only once. */
  seenFilms: string[]
  lastLesson: { chapterId: string; lessonId: string } | null
  quizResults: QuizResult[]
  completedMissions: string[]
  /** `mascot`: how much of Focus the learner wants to see. `less` keeps only the big moments. */
  settings: { textScale: number; reduceMotion: boolean; mascot: 'full' | 'less' | 'off' }
}

const KEY = 'focus-academy:v1'
/** What was last saved by this version, where the one before it does not look. Only for recovery, and ignored when it is damaged itself. */
const COPY = 'focus-academy:copy'
/** The first damaged copy that was found, as it was, before anything is written over it. Never read back by the app. */
const DAMAGED = 'focus-academy:damaged'

const initial: AppState = {
  name: '',
  met: false,
  cameraId: 'sony-a7iii',
  lensId: 'sony-fe-85-14-gm',
  completedLessons: [],
  lessonSteps: {},
  seenFilms: [],
  lastLesson: null,
  quizResults: [],
  completedMissions: [],
  settings: { textScale: 1, reduceMotion: false, mascot: 'full' },
}

type Loose = Record<string, unknown>
const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v)
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const isText = (v: unknown): v is string => typeof v === 'string'
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0
const isFlag = (v: unknown): v is boolean => typeof v === 'boolean'
const isSeen = (v: unknown): v is Seen => isObject(v) && Object.values(v).every(isCount)
const isResult = (v: unknown): v is QuizResult => isObject(v) && isText(v.quizId) && isCount(v.correct) && isCount(v.total) && v.total > 0 && isCount(v.at) && v.at < 8.64e15

/** Keeps every sound value, and fields this version does not know. `sound` is false when something had to be replaced: from `spare` where there is one. */
function clean({ stamp, ...saved }: Loose, spare: AppState = initial): { state: AppState; sound: boolean; stamp?: Stamp } {
  let sound = true
  const take = <T,>(from: Loose, name: string, fits: (v: unknown) => v is T, otherwise: T, instead: T = otherwise): T => {
    const value = from[name]
    if (value === undefined) return otherwise
    if (fits(value)) return value
    sound = false
    return instead
  }
  const list = <T,>(name: string, fits: (v: unknown) => v is T, instead: T[]): T[] => {
    const all = take(saved, name, Array.isArray as (v: unknown) => v is unknown[], [], instead)
    const good = all.filter(fits)
    if (good.length === all.length) return all as T[]
    sound = false
    return [...good, ...instead.filter((x) => !good.some((y) => same(x, y)))]
  }
  const steps = take(saved, 'lessonSteps', isObject, {}, spare.lessonSteps)
  const goodSteps = Object.entries(steps).filter(([, v]) => isCount(v))
  if (goodSteps.length < Object.keys(steps).length) sound = false
  const spareSteps = goodSteps.length < Object.keys(steps).length ? spare.lessonSteps : {}
  const settings = take(saved, 'settings', isObject, {}, { ...spare.settings })
  const state: AppState = {
    ...saved,
    name: take(saved, 'name', isText, initial.name, spare.name),
    met: take(saved, 'met', isFlag, initial.met, spare.met),
    cameraId: take(saved, 'cameraId', isText, initial.cameraId, spare.cameraId),
    lensId: take(saved, 'lensId', isText, initial.lensId, spare.lensId),
    completedLessons: list('completedLessons', isText, spare.completedLessons),
    lessonSteps: { ...spareSteps, ...(Object.fromEntries(goodSteps) as Record<string, number>) },
    seenFilms: list('seenFilms', isText, spare.seenFilms),
    lastLesson: take(saved, 'lastLesson', (v): v is AppState['lastLesson'] => v === null || (isObject(v) && isText(v.chapterId) && isText(v.lessonId)), null, spare.lastLesson),
    quizResults: list('quizResults', isResult, spare.quizResults),
    completedMissions: list('completedMissions', isText, spare.completedMissions),
    settings: {
      ...settings,
      textScale: take(settings, 'textScale', (v): v is number => typeof v === 'number' && v >= 1 && v <= 1.3, initial.settings.textScale, spare.settings.textScale),
      reduceMotion: take(settings, 'reduceMotion', isFlag, initial.settings.reduceMotion, spare.settings.reduceMotion),
      mascot: take(settings, 'mascot', (v): v is AppState['settings']['mascot'] => v === 'full' || v === 'less' || v === 'off', initial.settings.mascot, spare.settings.mascot),
    },
  }
  return { state, sound, stamp: isObject(stamp) && isCount(stamp.n) && isText(stamp.sum) ? { n: stamp.n, sum: stamp.sum, ...(isText(stamp.by) && isSeen(stamp.seen) && { by: stamp.by, seen: stamp.seen }) } : undefined }
}

const isKept = (v: unknown): v is Kept => isObject(v) && clean(v).sound && ['completedLessons', 'completedMissions', 'quizResults', 'lessonSteps'].every((k) => k in v)
/** All of it is sound, or it is not used at all. */
function readCopy(text: string | null): Copy | undefined {
  try {
    const c: unknown = JSON.parse(text ?? 'null')
    if (!isObject(c) || !isCount(c.n) || !isObject(c.state) || !isObject(c.bases) || !Array.isArray(c.gone) || !c.gone.every(isText) || !Array.isArray(c.past) || !c.past.every(isText)) return undefined
    const states = [c.state, ...Object.values(c.bases)].map((s) => (isKept(s) ? clean(s as unknown as Loose).state : undefined))
    if (states.some((s) => !s) || (c.kept !== undefined && !isKept(c.kept))) return undefined
    return { n: c.n, state: states[0]!, bases: Object.fromEntries(Object.keys(c.bases).map((k, i) => [k, states[i + 1]!])), past: c.past, gone: c.gone, kept: c.kept, seen: isSeen(c.seen) ? c.seen : undefined }
  } catch { return undefined }
}

/** False when the browser keeps nothing, as in some private windows. The app then remembers only until the tab is closed. */
let keeps = true
let state = initial
let kept: Kept | undefined
/** What was read last, and what it came to. */
let raw: string | null = null, rawCopy: string | null = null
let copy: Copy | undefined
let found: Found = { state: initial }
/** The stamp on what is saved, when it was made by this version and not passed on by an old tab. */
let signed: Stamp | undefined
/** This tab, how many changes were made in it, and the last change of every tab that it has heard of. */
const me = `t${Math.random().toString(36).slice(2, 10)}`
let count = 0
let known: Seen = {}
/** What was done here a short while ago. See `missing`. */
let fresh: { change: Change; n: number; at: number; tries: number }[] = []
const hear = (seen: Seen = {}) => { for (const [tab, n] of Object.entries(seen)) known[tab] = Math.max(known[tab] ?? 0, n) }

/** What is saved right now. Nothing saved means a fresh start, also when it was cleared while this tab was open. */
function read(): Found {
  if (!keeps) return { state, kept }
  let text: string | null, second: string | null
  try { text = localStorage.getItem(KEY); second = localStorage.getItem(COPY) } catch { keeps = false; return { state, kept } }
  if (text === raw && second === rawCopy) return found
  raw = text
  rawCopy = second
  // Nothing saved is a choice too. The copy does not bring it back.
  copy = text === null ? undefined : readCopy(second)
  signed = undefined
  hear(copy?.seen)
  if (text === null) { fresh = []; return (found = { state: initial }) }
  let result: ReturnType<typeof clean> | undefined
  try {
    const saved: unknown = JSON.parse(text)
    if (isObject(saved)) result = clean(saved, copy?.state)
  } catch { /* Not readable at all. */ }
  if (!result?.sound) try { if (localStorage.getItem(DAMAGED) === null) localStorage.setItem(DAMAGED, text) } catch { /* No room for a copy. */ }
  hear(result?.stamp?.seen)
  found = result ? reconcile(result.state, result.stamp, copy, Date.now()) : { state: copy?.state ?? initial, kept: copy?.kept }
  if (!found.old) signed = result?.stamp
  return found
}

function applySettings() {
  const root = document.documentElement
  root.style.setProperty('--text-scale', String(state.settings.textScale))
  root.dataset.motion = state.settings.reduceMotion ? 'reduced' : 'full'
}

const listeners = new Set<() => void>()
function show(next: Found) {
  if (next.state === state && same(next.kept, kept)) return
  state = next.state
  kept = next.kept
  applySettings()
  listeners.forEach((notify) => notify())
}

({ state, kept } = read())
applySettings()

/** Shows what is saved. What an old tab wrote over is put right at once, so its next press is compared with this one. */
const look = () => { const now = read(); if (now.mend || missing().length) save([]); else show(now) }

/** Gets what is saved now, and returns what should be different. It may run twice, so running it again must change nothing. */
type Change = (now: AppState) => Partial<AppState>

/**
 * Browsers pass a change between tabs a moment late, and on a busy computer after seconds. When two tabs save at that moment, the later one has not
 * seen the earlier, and writes without it. So every save says which changes it has counted in, and a tab that finds its own missing makes it again.
 * A change that was counted in is left alone: if it is not there now, it was removed on purpose.
 */
const LATE = 30_000
/** For a save that does not say what it counted in, from the version before this one. Only the time can tell there. */
const INSTANT = 300

/** What was done in this tab and is not counted in what was read last. */
function missing() {
  if (!keeps || raw === null) return []
  const now = performance.now(), seen = signed?.seen
  return fresh.filter((x) => now - x.at < LATE && x.tries < 50 && (seen ? (seen[me] ?? 0) < x.n : now - x.at < INSTANT))
}

/** The only way to save. */
function update(change: Change) {
  // First, so that what was cleared in the meantime is left behind.
  read()
  fresh = [...fresh, { change, n: ++count, at: performance.now(), tries: 0 }].slice(-50)
  save([change])
}

/** What is missing goes first, in the order it was done. `drop` lets go of what was offered back. */
function save(asked: Change[], drop = false) {
  const was = read(), now = was.state, lost = missing().filter((x) => !asked.includes(x.change))
  const patch = [...lost.map((x) => x.change), ...asked].reduce<Partial<AppState>>((all, change) => ({ ...all, ...change({ ...now, ...all }) }), {})
  // What is missing is always written, also when nothing looks different: a third tab may still be passing on what it was before.
  if (!was.mend && !lost.length && !(drop && was.kept) && Object.entries(patch).every(([k, v]) => same(v, now[k as keyof AppState]))) {
    // It is there already. Nothing is left to remember, so it cannot come back after another tab has changed it.
    fresh = fresh.filter((x) => !asked.includes(x.change))
    return show(was)
  }
  lost.forEach((x) => x.tries++)
  const next: Found = { state: { ...now, ...patch }, kept: drop ? undefined : was.kept }
  if (keeps) try {
    // Read back first, so the stamp is made from exactly what will be read.
    const state = JSON.parse(JSON.stringify(next.state)) as AppState, stampNow = Math.max(Date.now(), (copy?.n ?? 0) + 1)
    // Exactly what the state this starts from has counted in, and this tab. Of an old tab it is not known, so all that was heard of.
    const { [me]: _, ...others } = signed?.seen ?? known, seen: Seen = { ...Object.fromEntries(Object.entries(others).slice(-30)), [me]: count }
    const stamp: Stamp = { n: stampNow, sum: sumOf(state), by: me, seen }, text = JSON.stringify({ ...state, stamp })
    localStorage.setItem(KEY, text)
    raw = text
    signed = stamp
    copy = { ...nextCopy(stampNow, state, now, was, copy, next.kept), seen }
    try { rawCopy = JSON.stringify(copy); localStorage.setItem(COPY, rawCopy) } catch {
      // No room for a second copy. One that stayed behind could bring back what was removed, so there is none.
      copy = undefined
      rawCopy = null
      localStorage.removeItem(COPY)
    }
    found = next
  } catch {
    // Private browsing or full storage: the app keeps working for this visit.
    keeps = false
  }
  show(next)
}

// Another tab saved something, or this one was asleep and may have missed it.
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === COPY || e.key === null) look()
})
window.addEventListener('pageshow', look)
document.addEventListener('visibilitychange', () => { if (!document.hidden) look() })

/** Says what the learner saw and asked for, so the same press in two tabs never undoes itself. */
const mark = (list: string[], id: string, on: boolean) => (list.includes(id) === on ? list : on ? [...list, id] : list.filter((x) => x !== id))

export const actions = {
  setName: (name: string) => update(() => ({ name: name.slice(0, 20) })),
  setMet: (met: boolean) => update(() => ({ met })),
  visitLesson: (chapterId: string, lessonId: string) => update(() => ({ lastLesson: { chapterId, lessonId } })),
  reachStep: (key: string, step: number) => update((now) => ({ lessonSteps: { ...now.lessonSteps, [key]: step } })),
  sawFilm: (key: string) => update((now) => ({ seenFilms: mark(now.seenFilms, key, true) })),
  completeLesson: (key: string) => update((now) => ({ completedLessons: mark(now.completedLessons, key, true), lessonSteps: { ...now.lessonSteps, [key]: 0 } })),
  markLesson: (key: string, done: boolean) => update((now) => ({ completedLessons: mark(now.completedLessons, key, done) })),
  markMission: (id: string, done: boolean) => update((now) => ({ completedMissions: mark(now.completedMissions, id, done) })),
  addQuizResult: (result: QuizResult) => update((now) => ({ quizResults: now.quizResults.some((r) => same(r, result)) ? now.quizResults : [result, ...now.quizResults].slice(0, 50) })),
  setSettings: (patch: Partial<AppState['settings']>) => update((now) => ({ settings: { ...now.settings, ...patch } })),
  /** What an old tab wrote over comes back, and nothing that is here now is lost. */
  takeBack: () => { const back = kept; if (back) { save([(now) => together(now, back)], true) } },
  leaveOut: () => { save([], true) },
  /** Asked for on purpose, so the damaged copy and anything offered back go too. */
  resetProgress: () => {
    const reset: Change = () => ({ completedLessons: [], lessonSteps: {}, lastLesson: null, quizResults: [], completedMissions: [] })
    update(reset)
    save([reset], true)
    try { localStorage.removeItem(DAMAGED) } catch { /* Nothing was kept. */ }
  },
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const getState = () => state
export const useStore = () => useSyncExternalStore(subscribe, () => state)
/** What an old tab wrote over, when it is not certain that this was a mistake. */
export const useKept = () => useSyncExternalStore(subscribe, () => kept)

export const prefersReducedMotion = () =>
  state.settings.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
