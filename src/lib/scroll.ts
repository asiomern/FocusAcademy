import { prefersReducedMotion } from './store'

/** Scrolls only as far as needed, and not at all when the element is already in view. The fixed bars are kept clear by scroll-padding. */
export const bring = (el: Element | null | undefined) => el?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })

/** Back to the question after "another try": the first control gets the focus. */
export function bringBack(el: HTMLElement | null) {
  el?.querySelector<HTMLElement>('input:not(:disabled), button:not(:disabled), [role="slider"]')?.focus({ preventScroll: true })
  bring(el)
}
