import { prefersReducedMotion } from './store'

/** Scrolls only as far as needed, and not at all when the element is already in view. The fixed bars are kept clear by scroll-padding. */
export const bring = (el: Element | null | undefined, /** Without a ride, when the screen has just opened. */ atOnce = false) => el?.scrollIntoView({ block: 'nearest', behavior: atOnce || prefersReducedMotion() ? 'instant' : 'smooth' })

/**
 * After a choice: if the button that checks it is hidden, moves the page just enough to show it. Otherwise nothing moves.
 * The choice itself stays in view. Only on a screen too low for both may its picture go, and its words still stay.
 */
export function reveal(button: Element | null, chosen: Element | null | undefined) {
  const visual = window.visualViewport
  if (!button || (visual?.scale ?? 1) > 1.01) return
  const root = document.documentElement, { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(root)
  const low = Math.max(root.clientHeight, visual?.height ?? 0) - (parseFloat(scrollPaddingBottom) || 0), high = parseFloat(scrollPaddingTop) || 0
  const missing = button.getBoundingClientRect().bottom - low
  if (missing <= 8) return
  const room = chosen ? chosen.getBoundingClientRect().bottom - 64 - high : missing
  const by = Math.min(missing, room)
  if (by > 1) window.scrollBy({ top: by, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
}

/** Back to the question after "another try": the first control gets the focus. */
export function bringBack(el: HTMLElement | null) {
  el?.querySelector<HTMLElement>('input:not(:disabled), button:not(:disabled), [role="slider"]')?.focus({ preventScroll: true })
  bring(el)
}
