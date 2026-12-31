import { useSyncExternalStore } from 'react'

/**
 * Everything the app remembers, kept in this browser only.
 *
 * Never rename the key or change what a saved id means: learners would lose what they did. New information is added as a new field.
 * - Several tabs: every change starts from what is saved at that moment, never from what this tab remembers, and other tabs are told.
 * - Damaged data: each field is checked on its own, so one bad value never costs the others.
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
const isText = (v: unknown): v is string => typeof v === 'string'
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0
const isFlag = (v: unknown): v is boolean => typeof v === 'boolean'
const isResult = (v: unknown): v is QuizResult => isObject(v) && isText(v.quizId) && isCount(v.correct) && isCount(v.total) && v.total > 0 && isCount(v.at) && v.at < 8.64e15

/** Keeps every sound value, and fields this version does not know. `sound` is false when something had to be replaced. */
function clean(saved: Loose): { state: AppState; sound: boolean } {
  let sound = true
  const take = <T,>(from: Loose, name: string, fits: (v: unknown) => v is T, otherwise: T): T => {
    const value = from[name]
    if (value === undefined) return otherwise
    if (fits(value)) return value
    sound = false
    return otherwise
  }
  const list = <T,>(name: string, fits: (v: unknown) => v is T): T[] => {
    const all = take(saved, name, Array.isArray as (v: unknown) => v is unknown[], [])
    const good = all.filter(fits)
    if (good.length < all.length) sound = false
    return good.length < all.length ? good : (all as T[])
  }
  const steps = take(saved, 'lessonSteps', isObject, {})
  const goodSteps = Object.entries(steps).filter(([, v]) => isCount(v))
  if (goodSteps.length < Object.keys(steps).length) sound = false
  const settings = take(saved, 'settings', isObject, {})
  const state: AppState = {
    ...saved,
    name: take(saved, 'name', isText, initial.name),
    met: take(saved, 'met', isFlag, initial.met),
    cameraId: take(saved, 'cameraId', isText, initial.cameraId),
    lensId: take(saved, 'lensId', isText, initial.lensId),
    completedLessons: list('completedLessons', isText),
    lessonSteps: Object.fromEntries(goodSteps) as Record<string, number>,
    seenFilms: list('seenFilms', isText),
    lastLesson: take(saved, 'lastLesson', (v): v is AppState['lastLesson'] => v === null || (isObject(v) && isText(v.chapterId) && isText(v.lessonId)), null),
    quizResults: list('quizResults', isResult),
    completedMissions: list('completedMissions', isText),
    settings: {
      ...settings,
      textScale: take(settings, 'textScale', (v): v is number => typeof v === 'number' && v >= 1 && v <= 1.3, initial.settings.textScale),
      reduceMotion: take(settings, 'reduceMotion', isFlag, initial.settings.reduceMotion),
      mascot: take(settings, 'mascot', (v): v is AppState['settings']['mascot'] => v === 'full' || v === 'less' || v === 'off', initial.settings.mascot),
    },
  }
  return { state, sound }
}

/** False when the browser keeps nothing, as in some private windows. The app then remembers only until the tab is closed. */
let keeps = true
let state = initial
let raw: string | null = null

/** What is saved right now. Nothing saved means a fresh start, also when it was cleared while this tab was open. */
function read(): AppState {
  if (!keeps) return state
  let text: string | null
  try { text = localStorage.getItem(KEY) } catch { keeps = false; return state }
  if (text === raw) return state
  raw = text
  if (text === null) return initial
  let result = { state: initial, sound: false }
  try {
    const saved: unknown = JSON.parse(text)
    if (isObject(saved)) result = clean(saved)
  } catch { /* Not readable at all. */ }
  if (!result.sound) try { if (localStorage.getItem(DAMAGED) === null) localStorage.setItem(DAMAGED, text) } catch { /* No room for a copy. */ }
  return result.state
}

function applySettings() {
  const root = document.documentElement
  root.style.setProperty('--text-scale', String(state.settings.textScale))
  root.dataset.motion = state.settings.reduceMotion ? 'reduced' : 'full'
}

const listeners = new Set<() => void>()
function show(next: AppState) {
  if (next === state) return
  state = next
  applySettings()
  listeners.forEach((notify) => notify())
}

state = read()
applySettings()

/** Gets what is saved now, and returns what should be different. It may run twice, so running it again must change nothing. */
type Change = (now: AppState) => Partial<AppState>
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Browsers pass a change between tabs a few milliseconds late. When two tabs save at that very moment, the later one has not seen the earlier.
 * So a change is remembered for an instant, and made again if another tab has just written without it. Two tries are enough, and keep two tabs from arguing.
 */
const INSTANT = 300
let fresh: { change: Change; at: number; tries: number }[] = []
const recent = () => fresh.filter((x) => performance.now() - x.at < INSTANT && x.tries < 2)

/** The only way to save. */
function update(change: Change) {
  fresh = [...recent(), { change, at: performance.now(), tries: 0 }]
  save([change])
}

/** Returns whether there was something to write. */
function save(changes: Change[]): boolean {
  const now = read(), patch = changes.reduce<Partial<AppState>>((all, change) => ({ ...all, ...change({ ...now, ...all }) }), {})
  if (Object.entries(patch).every(([k, v]) => same(v, now[k as keyof AppState]))) { show(now); return false }
  const next = { ...now, ...patch }
  if (keeps) try {
    const text = JSON.stringify(next)
    localStorage.setItem(KEY, text)
    raw = text
  } catch {
    // Private browsing or full storage: the app keeps working for this visit.
    keeps = false
  }
  show(next)
  return true
}

// Another tab saved something, or this one was asleep and may have missed it.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  show(read())
  fresh = e.newValue === null ? [] : recent()
  if (fresh.length && save(fresh.map((x) => x.change))) fresh.forEach((x) => x.tries++)
})
window.addEventListener('pageshow', () => show(read()))
document.addEventListener('visibilitychange', () => { if (!document.hidden) show(read()) })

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
  /** Asked for on purpose, so the damaged copy goes too. */
  resetProgress: () => {
    update(() => ({ completedLessons: [], lessonSteps: {}, lastLesson: null, quizResults: [], completedMissions: [] }))
    try { localStorage.removeItem(DAMAGED) } catch { /* Nothing was kept. */ }
  },
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const getState = () => state
export const useStore = () => useSyncExternalStore(subscribe, () => state)

export const prefersReducedMotion = () =>
  state.settings.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
