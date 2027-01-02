import type { AppState } from './store'

/**
 * Protects what was learned from a tab that still runs the version before this one. Such a tab writes everything it remembers on every press,
 * over anything that was done elsewhere since it was opened.
 *
 * Every save of ours carries a stamp that the old version passes on without understanding, so its writes can be told apart.
 * A second copy, which the old version does not know, says what was saved before it wrote.
 * - Brought back alone: only what the old tab never knew about, so it cannot have been removed there on purpose.
 * - Any doubt, such as a reset or a mark that was taken off in the old tab: its choice stands, and the rest is offered, never brought back alone.
 * - Removed here on purpose: an old tab cannot bring it back.
 * Nothing in this file reads or writes the browser.
 */
/** `by` is the tab that saved, and `seen` the last change of each tab that is counted in. Missing in what the versions before this one saved. */
export interface Stamp { n: number; sum: string; by?: string; seen?: Seen }
export type Seen = Record<string, number>
export type Kept = Pick<AppState, 'completedLessons' | 'completedMissions' | 'quizResults' | 'lessonSteps'>
export interface Copy {
  n: number
  state: AppState
  seen?: Seen
  /** What an old tab is known to remember, by the stamp it carries. '' is a tab from before there were stamps. */
  bases: Record<string, AppState>
  /** The stamps just before this one. Seen again, they come from an old tab. */
  past: string[]
  /** What was there and was removed. */
  gone: string[]
  /** What an old tab wrote over and may have been removed on purpose. Waits for the learner to decide. */
  kept?: Kept
}
export interface Found { state: AppState; kept?: Kept; /** Written by an old tab, which now remembers this. */ old?: { by: string; state: AppState }; /** What is saved is not the whole of it, and should be saved again. */ mend?: boolean }

const same = (a: unknown, b: unknown) => canonical(a) === canonical(b)
const canonical = (v: unknown): string => JSON.stringify(v, (_, x: unknown) => (typeof x === 'object' && x !== null && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x)) ?? ''

/** Not a secret. It only has to differ when the content does. */
export function sumOf(state: AppState): string {
  let h = 0x811c9dc5
  for (const c of canonical(state)) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193)
  return (h >>> 0).toString(36)
}

const resultId = (r: AppState['quizResults'][number]) => `q:${r.quizId}@${r.at}`
/** One name for everything that counts as progress. */
export const idsOf = (s: Kept) => new Set([
  ...s.completedLessons.map((x) => `l:${x}`), ...s.completedMissions.map((x) => `m:${x}`), ...s.quizResults.map(resultId), ...Object.keys(s.lessonSteps).map((x) => `s:${x}`),
])
const unique = <T,>(list: T[], id: (x: T) => string) => [...new Map(list.map((x) => [id(x), x])).values()]

/** The progress of two states together, only what `wanted` lets through. `first` wins where both know a step. */
function gather(first: Kept, second: Kept, wanted: (id: string) => boolean): Kept {
  return {
    completedLessons: [...new Set([...first.completedLessons, ...second.completedLessons])].filter((x) => wanted(`l:${x}`)),
    completedMissions: [...new Set([...first.completedMissions, ...second.completedMissions])].filter((x) => wanted(`m:${x}`)),
    quizResults: unique([...first.quizResults, ...second.quizResults], resultId).filter((r) => wanted(resultId(r))).sort((a, b) => b.at - a.at).slice(0, 50),
    lessonSteps: Object.fromEntries(Object.entries({ ...second.lessonSteps, ...first.lessonSteps }).filter(([k]) => wanted(`s:${k}`))),
  }
}
export const together = (state: AppState, kept: Kept): AppState => ({ ...state, ...gather(state, kept, () => true) })

/** Name, settings and anything else with one value: what the old tab changed is taken from it, the rest from the copy. */
function settle(wrote: object, knew: object | undefined, had: object): Record<string, unknown> {
  const w = wrote as Record<string, unknown>, k = knew as Record<string, unknown> | undefined, h = had as Record<string, unknown>
  return Object.fromEntries([...new Set([...Object.keys(h), ...Object.keys(w)])].map((name) => [name, !(name in h) || (k && name in w && !same(w[name], k[name])) ? w[name] : h[name]]))
}

export const stampId = (s: Stamp) => `${s.n}.${s.sum}`
/** Two tabs of this version may pass each other by this much. Anything older was remembered by an old tab. */
const PASSING = 2000
/** A save and its copy travel between tabs one after the other, and can cross those of another tab. What is this new was not written by an old tab. */
const CROSSING = 10_000

/** What is really there, from what is saved and the copy. */
export function reconcile(wrote: AppState, stamp: Stamp | undefined, copy: Copy | undefined, clock: number): Found {
  const ours = stamp !== undefined && stamp.sum === sumOf(wrote)
  const by = stamp ? String(stamp.n) : ''
  const old = ours ? undefined : { by, state: wrote }
  if (!copy) return { state: wrote, old }
  // A tab that finds its own change missing makes it again by itself, so nothing has to be guessed here.
  const crossing = ours && stamp.seen !== undefined && clock - stamp.n < CROSSING
  const behind = !stamp || (!crossing && (stamp.n < (ours ? copy.n - PASSING : copy.n) || copy.past.includes(stampId(stamp))))
  // Our own save, or an old tab that started from the latest one and so knew everything.
  if (!behind) return { state: wrote, old, kept: copy.kept }

  const had = copy.state, knew = copy.bases[by], gone = new Set(copy.gone)
  const wroteIds = idsOf(wrote), hadIds = idsOf(had), knewIds = knew && idsOf(knew)
  const added = new Set(knewIds ? [...wroteIds].filter((id) => !knewIds.has(id)) : [])
  // Steps are never taken back one by one, so a reset in the old tab always shows here, unless it had nothing to begin with.
  const sure = knewIds !== undefined && knewIds.size > 0 && [...knewIds].every((id) => wroteIds.has(id)) && ![...added].some((id) => gone.has(id))
  const rest = { ...settle(wrote, knew, had), settings: settle(wrote.settings, knew?.settings, had.settings) } as unknown as AppState
  rest.seenFilms = [...new Set([...had.seenFilms, ...wrote.seenFilms])]

  const wanted = sure ? (id: string) => hadIds.has(id) || added.has(id) : (id: string) => wroteIds.has(id) && !gone.has(id)
  const progress = gather(had, wrote, wanted)
  for (const key of Object.keys(progress.lessonSteps)) if (key in wrote.lessonSteps && (!knew || wrote.lessonSteps[key] !== knew.lessonSteps[key])) progress.lessonSteps[key] = wrote.lessonSteps[key]
  const state = { ...rest, ...progress }
  if (sure) return { state, old: { by, state: wrote }, kept: copy.kept, mend: true }

  // Offered: what the copy had, and what was removed here and then done again in the old tab.
  const now = idsOf(state), before = copy.kept ? together(had, copy.kept) : had, beforeIds = idsOf(before)
  const missing = gather(before, wrote, (id) => !now.has(id) && (beforeIds.has(id) || added.has(id) || !knew))
  return { state, old: { by, state: wrote }, kept: idsOf(missing).size ? missing : undefined, mend: true }
}

/** The copy that belongs to a save of ours. */
export function nextCopy(n: number, state: AppState, before: AppState, found: Found, copy: Copy | undefined, kept: Kept | undefined): Copy {
  const now = idsOf(state)
  const gone = [...new Set([...(copy?.gone ?? []), ...[...idsOf(copy?.state ?? before), ...idsOf(before)].filter((id) => !now.has(id))])].filter((id) => !now.has(id)).slice(-400)
  const bases = { ...copy?.bases }
  if (found.old) { delete bases[found.old.by]; bases[found.old.by] = found.old.state }
  // The oldest stamps go first. The tab from before there were stamps always stays.
  for (const name of Object.keys(bases).filter((x) => x).slice(0, -3)) delete bases[name]
  return { n, state, bases, past: copy ? [...copy.past, stampId({ n: copy.n, sum: sumOf(copy.state) })].slice(-20) : [], gone, kept }
}
