import { useSyncExternalStore } from 'react'

/**
 * One place that knows how the page meets the window: whether anything waits below, how far down we are, and how much empty room to leave at the end.
 * A screen whose content fits stays still. The empty room under the content (`tail`) shrinks to whatever is left, so blank space alone never makes a page scroll.
 */
interface View { /** Content waits below the visible part. */ more: boolean; /** Far enough down for a way back up. */ far: boolean }

const TAIL_REM = 4.5
const FAR = 1.1
let view: View = { more: false, far: false }
let screen: { el: HTMLElement; tail: HTMLElement | null } | undefined
let frame = 0
const listeners = new Set<() => void>()

function measure() {
  frame = 0
  if (!screen?.el.isConnected) return
  const root = document.documentElement
  const { el, tail } = screen
  const bar = parseFloat(getComputedStyle(el.closest('main')!).paddingBottom) || 0
  const room = root.clientHeight - bar
  const end = (tail ? tail.getBoundingClientRect().top : el.getBoundingClientRect().bottom) + window.scrollY
  if (tail) {
    const full = TAIL_REM * parseFloat(getComputedStyle(root).fontSize), left = Math.floor(room - end)
    const height = `${left >= 0 && left < full ? left : full}px`
    if (tail.style.height !== height) tail.style.height = height
  }
  // With the phone's keyboard open the arrow would sit on the field.
  const typing = Boolean(window.visualViewport && window.visualViewport.height * window.visualViewport.scale < window.innerHeight * 0.8)
  const next = { more: !typing && end > window.scrollY + room + 12, far: !typing && window.scrollY > root.clientHeight * FAR }
  if (next.more === view.more && next.far === view.far) return
  view = next
  listeners.forEach((notify) => notify())
}
const soon = () => { frame ||= requestAnimationFrame(measure) }
const watch = new ResizeObserver(soon)
window.addEventListener('scroll', soon, { passive: true })
window.addEventListener('resize', soon)
window.visualViewport?.addEventListener('resize', soon)

/** The screen that is shown now. Its size is followed, so an answer that opens or larger text count at once. */
export function followScreen(el: HTMLElement, tail: HTMLElement | null) {
  screen = { el, tail }
  watch.observe(el)
  measure()
  return () => { watch.unobserve(el); if (screen?.el === el) screen = undefined }
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
export const usePageView = () => useSyncExternalStore(subscribe, () => view)
