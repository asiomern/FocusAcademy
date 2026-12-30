import { useEffect, useSyncExternalStore } from 'react'
import { saveData } from '../lib/preload'
import { getState, prefersReducedMotion } from '../lib/store'
import { loadClip, poseUrl, prepare } from './clips'
import { acts, places, SPEAK_MS, timing, type Act, type ActId, type EventId, type Facts, type PlaceId } from './config'
import { player } from './player'

/**
 * Decides what Focus does. Places register here, and exactly one of them is alive.
 * Every clock and every pending download belongs to a scene. When the learner moves on, the scene ends and takes them along, so nothing arrives late.
 */
export interface Spot { id: symbol; place: PlaceId; host: HTMLElement; /** Next to a question: no movement until something happens. */ calm: boolean }
interface View { spot?: symbol; line?: string; still?: string; live: boolean }

const list = Object.entries(acts) as [ActId, Act][]
const random = ([from, to]: readonly [number, number]) => from + Math.random() * (to - from)
const stillOnly = () => prefersReducedMotion() || saveData()

/* What was already done during this visit */
const lastPlayed = new Map<ActId, number>()
const used = new Set<string>()
const lineAt = new Map<ActId, number>()
let run = 0

/** Called when an answer is checked. Only answers that were right on the first try count, and a miss starts over. */
export function answered(ok: boolean, misses = 0) {
  run = ok && !misses ? run + 1 : 0
  if (run % 3 === 2) fetchActs(['streak'])
  if (!ok) fetchActs(['struggle'])
}

/** The act that answers an event. The run of answers is known here, the rest comes from the screen. */
export function choose(event: EventId, facts: Facts = {}): ActId | undefined {
  const known = { run, ...facts }
  const [id, act] = list.filter(([, a]) => a.on === event && (!a.when || a.when(known))).sort((a, b) => b[1].priority - a[1].priority)[0] ?? []
  if (!id || !act || (act.once && used.has(act.once[0])) || (act.rest && Date.now() - (lastPlayed.get(id) ?? -Infinity) < act.rest)) return undefined
  return id
}
/** The next wording, in turn. */
export function lineFor(id: ActId) {
  const { lines }: Act = acts[id]
  if (!lines) return undefined
  const at = lineAt.get(id) ?? Math.floor(Math.random() * lines.length)
  lineAt.set(id, (at + 1) % lines.length)
  return lines[at].replace('{run}', String(run))
}

/** Whether he is shown in this place, by the learner's own choice. */
export function shows(place: PlaceId, act?: ActId) {
  const { mascot } = getState().settings
  return mascot === 'full' || (mascot === 'less' && (places[place].major || Boolean(act && (acts[act] as Act).major)))
}

function fetchActs(ids: ActId[]) {
  const { mascot } = getState().settings
  if (mascot === 'off') return
  prepare([...new Set(ids.map((id) => acts[id] as Act).filter((a) => mascot === 'full' || a.major).map((a) => a.clip))], stillOnly())
}
/** What is likely to happen on this screen. Fetched once the screen has settled. */
export function useExpect(...events: EventId[]) {
  const key = events.join()
  useEffect(() => {
    if (!key) return
    // Special cases, such as a run of answers, are fetched when they come near.
    const timer = setTimeout(() => fetchActs(list.filter(([, a]) => a.on && key.split(',').includes(a.on) && a.priority <= 10).map(([id]) => id)), 1200)
    return () => clearTimeout(timer)
  }, [key])
}

let view: View = { live: false }
const listeners = new Set<() => void>()
const show = (patch: Partial<View>) => { view = { ...view, ...patch }; listeners.forEach((notify) => notify()) }
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const useView = () => useSyncExternalStore(subscribe, () => view)

const TOUCHES = ['pointerdown', 'keydown', 'input', 'scroll']

class Scene {
  private timers = new Map<string, number>()
  private over = false
  private seen = false
  private settled = false
  private waited = false
  private touchedAt = 0
  private playing?: ActId
  private moving = false
  private pending?: { id: ActId; facts: Facts; at: number }
  private lastGesture?: ActId
  private watch: IntersectionObserver
  private quiet: boolean

  constructor(readonly spot: Spot) {
    this.quiet = spot.calm || !places[spot.place].gestures
    show({ spot: spot.id, line: undefined, still: undefined, live: false })
    // Seen means clear of the strip above and the tab bar below.
    this.watch = new IntersectionObserver((all) => { this.seen = all[all.length - 1].isIntersecting; this.wake() }, { threshold: 0.6, rootMargin: '-48px 0px -72px' })
    this.watch.observe(spot.host)
    document.addEventListener('visibilitychange', this.wake)
    for (const name of TOUCHES) window.addEventListener(name, this.touched, { passive: true, capture: true })
  }

  end() {
    this.over = true
    this.timers.forEach((t) => clearTimeout(t))
    this.watch.disconnect()
    document.removeEventListener('visibilitychange', this.wake)
    for (const name of TOUCHES) window.removeEventListener(name, this.touched, { capture: true })
    player().setRunning(false)
    player().canvas.remove()
  }

  private after(name: string, ms: number, act: () => void) { this.stop(name); this.timers.set(name, window.setTimeout(act, ms)) }
  private stop(...names: string[]) { names.forEach((n) => clearTimeout(this.timers.get(n))) }
  private get awake() { return this.seen && !document.hidden }

  /** Came into view, left it, or the app was hidden or shown. */
  private wake = () => {
    if (this.over) return
    player().setRunning(this.awake)
    if (!this.awake) { this.stop('blink', 'gesture', 'waiting', 'idle'); return }
    const { pending } = this
    this.pending = undefined
    // During a step an old reaction means nothing any more.
    if (pending && (this.spot.place !== 'step' || Date.now() - pending.at < 4000)) void this.play(pending.id, pending.facts)
    else if (!this.settled && !stillOnly()) void this.rest()
    this.settled = true
    this.startWaiting()
    if (stillOnly()) return
    this.nextBlink()
    if (!this.quiet && getState().settings.mascot === 'full') this.nextGesture()
  }
  /** Anything the learner does starts the waiting over. */
  private touched = () => { this.touchedAt = Date.now(); if (this.awake) this.startWaiting() }
  private startWaiting() {
    if (this.spot.calm && !this.waited) this.after('waiting', timing.waiting, () => { this.waited = true; this.happen('waiting') })
    if (this.spot.place !== 'feedback') this.after('idle', timing.idle, () => this.happen('idle'))
  }

  private nextBlink() { this.after('blink', random(timing.blink), () => { void this.gesture('blink'); this.nextBlink() }) }
  private nextGesture() {
    this.after('gesture', random(timing.gesture), () => {
      const all = list.filter(([id, a]) => a.weight && id !== this.lastGesture)
      let at = Math.random() * all.reduce((sum, [, a]) => sum + a.weight!, 0)
      const id = all.find(([, a]) => (at -= a.weight!) < 0)?.[0] ?? all[0][0]
      // Not while the learner is in the middle of something.
      if (Date.now() - this.touchedAt > 2500) { this.lastGesture = id; void this.gesture(id) }
      this.nextGesture()
    })
  }
  private async gesture(id: ActId) {
    if (this.moving || this.playing) return
    this.moving = true
    try {
      const clip = await loadClip(acts[id].clip)
      if (this.over || this.playing || !this.awake) return
      this.put()
      player().play(clip, { onEnd: () => void this.rest() })
    } catch { /* Next time. */ } finally { this.moving = false }
  }

  private put() {
    if (player().canvas.parentElement !== this.spot.host) this.spot.host.append(player().canvas)
    player().setRunning(this.awake)
    if (!view.live || view.still) show({ live: true, still: undefined })
  }

  /** Back to the resting state: breathing, or simply standing. The small blink clip is enough for standing. */
  private async rest() {
    try {
      const clip = await loadClip(this.quiet ? 'blink' : acts.idle.clip)
      if (this.over || this.playing) return
      player().play(clip, this.quiet ? { still: true } : { loop: true })
      this.put()
    } catch { /* The still picture stays. */ }
  }

  happen(event: EventId, facts: Facts = {}) {
    const id = choose(event, facts)
    if (!id || !shows(this.spot.place, id)) return
    if (this.playing && acts[id].priority < acts[this.playing].priority) return
    // Not on screen yet: it waits for the learner to get there, and is dropped with the scene.
    if (!this.awake) { this.pending = { id, facts, at: Date.now() }; return }
    void this.play(id, facts)
  }

  private async play(id: ActId, facts: Facts) {
    const act: Act = acts[id]
    lastPlayed.set(id, Date.now())
    act.once?.forEach((key) => used.add(key))
    this.playing = id
    this.stop('pose', 'patience')
    const line = places[this.spot.place].bubble === 'none' ? undefined : lineFor(id)
    show({ line })
    if (line) this.after('line', SPEAK_MS, () => show({ line: undefined }))
    let posed = false
    const current = () => !this.over && this.playing === id
    const done = () => {
      if (!current()) return
      this.playing = undefined
      if (act.then) this.happen(act.then, facts)
      if (this.playing) return
      if (stillOnly()) show({ still: undefined })
      else void this.rest()
    }
    // One telling picture instead of the movement. It stays for as long as he speaks.
    const pose = () => {
      if (!current()) return
      posed = true
      player().canvas.remove()
      show({ live: false, still: poseUrl(act.clip) })
      this.after('pose', SPEAK_MS, () => { if (!act.then) show({ still: undefined }); done() })
    }
    if (stillOnly()) { pose(); return }
    this.after('patience', timing.patience, pose)
    try {
      const clip = await loadClip(act.clip)
      if (!current() || posed) return
      this.stop('patience')
      player().play(clip, { onEnd: done })
      this.put()
    } catch { if (current() && !posed) { this.stop('patience'); pose() } }
  }
}

const spots: Spot[] = []
let scene: Scene | undefined
function settle() {
  const top = spots.reduce<Spot | undefined>((best, s) => (!best || places[s.place].rank >= places[best.place].rank ? s : best), undefined)
  if (top === scene?.spot) return
  scene?.end()
  scene = top && new Scene(top)
  if (!top) show({ spot: undefined, line: undefined, still: undefined, live: false })
}
/** Puts him in a place. Returns how to take him away. */
export function enter(spot: Spot) {
  spots.push(spot)
  settle()
  return () => { spots.splice(spots.indexOf(spot), 1); settle() }
}
/** Something happened in this place. Ignored when he is standing somewhere else. */
export const tell = (place: PlaceId, event: EventId, facts?: Facts) => { if (scene?.spot.place === place) scene.happen(event, facts) }

/* Leaving a lesson by its own exit button. The goodbye waits on the screen that opens, so leaving is never delayed. */
let left = { at: -Infinity, ended: false }
export const leaveLesson = (ended: boolean) => { left = { at: Date.now(), ended } }
export const justLeft = () => (Date.now() - left.at < 3000 ? { ended: left.ended } : undefined)
