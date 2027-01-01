import { useSyncExternalStore } from 'react'

/** Everything the app remembers, kept in this browser only. Bump VERSION and extend `load` when the shape changes. */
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

const VERSION = 1
const KEY = `focus-academy:v${VERSION}`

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

function load(): AppState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!saved || typeof saved !== 'object') return initial
    return { ...initial, ...saved, settings: { ...initial.settings, ...saved.settings } }
  } catch {
    return initial
  }
}

let state = load()
const listeners = new Set<() => void>()

function applySettings() {
  const root = document.documentElement
  root.style.setProperty('--text-scale', String(state.settings.textScale))
  root.dataset.motion = state.settings.reduceMotion ? 'reduced' : 'full'
}
applySettings()

function update(patch: Partial<AppState>) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Private browsing or full storage: the app keeps working for this visit.
  }
  applySettings()
  listeners.forEach((notify) => notify())
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

export const actions = {
  setName: (name: string) => update({ name: name.slice(0, 20) }),
  setMet: (met: boolean) => update({ met }),
  visitLesson: (chapterId: string, lessonId: string) => update({ lastLesson: { chapterId, lessonId } }),
  reachStep: (key: string, step: number) => { if (state.lessonSteps[key] !== step) update({ lessonSteps: { ...state.lessonSteps, [key]: step } }) },
  sawFilm: (key: string) => { if (!state.seenFilms.includes(key)) update({ seenFilms: [...state.seenFilms, key] }) },
  completeLesson: (key: string) => update({ completedLessons: [...new Set([...state.completedLessons, key])], lessonSteps: { ...state.lessonSteps, [key]: 0 } }),
  toggleLesson: (key: string) => update({ completedLessons: toggle(state.completedLessons, key) }),
  toggleMission: (id: string) => update({ completedMissions: toggle(state.completedMissions, id) }),
  addQuizResult: (result: QuizResult) => update({ quizResults: [result, ...state.quizResults].slice(0, 50) }),
  setSettings: (patch: Partial<AppState['settings']>) => update({ settings: { ...state.settings, ...patch } }),
  resetProgress: () => update({ completedLessons: [], lessonSteps: {}, lastLesson: null, quizResults: [], completedMissions: [] }),
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const getState = () => state
export const useStore = () => useSyncExternalStore(subscribe, () => state)

export const prefersReducedMotion = () =>
  state.settings.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
