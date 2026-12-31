import { usePageView } from '../lib/page'
import { prefersReducedMotion } from '../lib/store'
import { Icon } from './Icon'
import s from './ScrollCue.module.css'

/**
 * A quiet arrow while something waits below, and a way back up after a long scroll. It never takes a touch meant for the page.
 * Going up only scrolls. The step, the answers and the controls stay as they were.
 */
export function ScrollCue() {
  const { more, far } = usePageView()
  const up = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    document.querySelector('main')?.focus({ preventScroll: true })
  }
  return (
    <div className={s.cue} data-more={more} data-far={far}>
      <span className={s.more} aria-hidden><Icon name="down" size={22} /></span>
      <button type="button" className={s.up} onClick={up} aria-label="חזרה לראש המסך" inert={!far}><Icon name="up" size={20} /></button>
    </div>
  )
}
