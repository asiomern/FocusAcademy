import { useSyncExternalStore } from 'react'

/**
 * One place that decides how the page meets the window. No screen handles any of this by itself.
 * - A screen whose content fits stays completely still: nothing to scroll, and no elastic pull (`data-still` on <html>).
 * - Content that misses by a few pixels is fitted by closing empty gaps (`--snug`). Text, pictures and controls keep their size.
 * - Anything longer scrolls naturally, with an arrow while more waits below and a way back up after a real scroll.
 */
interface View { /** Content waits below the visible part. */ more: boolean; /** Scrolled far enough for a way back up. */ far: boolean }

/** Empty room under a long screen, so its last words clear the arrow strip. */
const TAIL_REM = 4.5
/** The most that may be taken out of the gaps. More than this is real content, and it scrolls. */
const SNUG_REM = 1.75
/** A lesson step has a little more empty room, around the line over its buttons and inside a right answer. Taken only when everything then fits. */
const SNUG_STEP_REM = 3
/** Screens that fill the window by themselves (openings, the introduction) have more air over the photo. */
const SNUG_FULL_REM = 3.25
/** The way up appears after this part of a window, or at the very end of anything that was scrolled. */
const FAR = 0.25
const FAR_END = 64
const SETTLED = 180

const root = document.documentElement
let view: View = { more: false, far: false }
let screen: { el: HTMLElement; tail: HTMLElement | null } | undefined
let frame = 0, settling = 0
let snug = 0, fittedFor = ''
const listeners = new Set<() => void>()

const rem = () => parseFloat(getComputedStyle(root).fontSize)
/** The part of the window that belongs to the content, without the tab bar. */
const room = (el: HTMLElement) => root.clientHeight - (parseFloat(getComputedStyle(el.closest('main')!).paddingBottom) || 0)
const contentEnd = () => (screen!.tail ? screen!.tail.getBoundingClientRect().top : screen!.el.getBoundingClientRect().bottom) + window.scrollY
const setSnug = (px: number) => { snug = px; if (px) root.style.setProperty('--snug', `${px}px`); else root.style.removeProperty('--snug') }

/** Closes the gaps by what is missing, only when that is enough for everything to fit. */
function fit() {
  settling = 0
  if (!screen?.el.isConnected) return
  const place = `${location.pathname}${location.search} ${root.clientWidth}x${root.clientHeight}`
  const had = place === fittedFor ? snug : 0
  fittedFor = place
  setSnug(0)
  const space = room(screen.el), missing = Math.ceil(contentEnd() - space)
  if (missing > 0) {
    const unit = rem(), step = screen.el.querySelector('[data-step-title]') !== null
    const most = (!screen.tail ? SNUG_FULL_REM : step ? SNUG_STEP_REM : SNUG_REM) * unit
    // Half a rem more where there is some, so the last button does not touch the tab bar.
    if (missing <= most) setSnug(Math.min(most, missing + unit / 2))
    // An answer that opened made the screen long. What is above it stays where it was.
    // The extra room of a step is all below its content, so it opens again when it no longer helps.
    if (contentEnd() > space + 0.05) setSnug(step && had > SNUG_REM * unit ? 0 : had)
  }
  look()
}

/** Reads where we are. Runs on every scroll, so it only writes what has changed. */
function look() {
  frame = 0
  if (!screen?.el.isConnected) return
  const { el, tail } = screen
  const end = contentEnd()
  if (tail) {
    const unit = rem(), full = TAIL_REM * unit, left = Math.floor(room(el) - end)
    const height = `${left >= 0 ? Math.min(left, full) : -left <= SNUG_REM * unit ? unit : full}px`
    if (tail.style.height !== height) tail.style.height = height
  }
  const visual = window.visualViewport, zoomed = (visual?.scale ?? 1) > 1.01
  const field = document.activeElement?.matches('input:not([type=range], [type=checkbox], [type=radio]), textarea') ?? false
  // With the phone's keyboard open the arrows would sit on the field.
  const typing = Boolean(visual && visual.height * visual.scale < root.clientHeight * 0.8)
  // A browser bar that slid away makes the window taller than the page was laid out for.
  const tall = Math.max(root.clientHeight, visual ? visual.height * visual.scale : 0)
  const bar = root.clientHeight - room(el)
  // The laid out height. scrollHeight also counts a step that is still sliding into place, and the page would be loose until it lands.
  const long = document.body.getBoundingClientRect().height > root.clientHeight + 1
  // Zoomed in, or with a keyboard, the page must stay free to move even when it is short.
  const still = String(!long && !zoomed && !typing && !field)
  if (root.dataset.still !== still) root.dataset.still = still

  const more = long && !typing && end > window.scrollY + tall - bar + 12
  const far = long && !typing && (window.scrollY > tall * FAR || (!more && window.scrollY >= FAR_END))
  if (more === view.more && far === view.far) return
  view = { more, far }
  listeners.forEach((notify) => notify())
}
const soon = () => { frame ||= requestAnimationFrame(look) }
/** Something changed its size. The gaps wait until it comes to rest, so they never move along with an animation. */
const changed = () => { soon(); clearTimeout(settling); settling = window.setTimeout(fit, SETTLED) }
const watch = new ResizeObserver(changed)
watch.observe(document.body)
window.addEventListener('scroll', soon, { passive: true })
window.addEventListener('resize', changed)
window.visualViewport?.addEventListener('resize', soon)
document.addEventListener('focusin', soon)
document.addEventListener('focusout', soon)

/** The screen that is shown now. Its size is followed, so an answer that opens or larger text count at once. */
export function followScreen(el: HTMLElement, tail: HTMLElement | null) {
  screen = { el, tail }
  watch.observe(el)
  fit()
  return () => { watch.unobserve(el); if (screen?.el === el) screen = undefined }
}
/** The address changed, also when it is only another step on the same screen. */
export const newPlace = fit

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const usePageView = () => useSyncExternalStore(subscribe, () => view)
