import { useEffect, useRef, useState, type ReactNode } from 'react'
import { bring } from '../lib/scroll'
import type { EventId, Facts, PlaceId } from '../mascot/config'
import { choose, lineFor, shows } from '../mascot/director'
import { Focus } from '../mascot/Focus'
import { Button } from './Button'
import { cx } from './cx'
import { useNews } from './Entry'
import { Icon } from './Icon'
import s from './Feedback.module.css'

/** What Focus says about it. He stands inside the panel, and the panel is his bubble. To an answer from before he has nothing to add, so he stays where he was. */
interface Cue { cue?: EventId; facts?: Facts; place?: PlaceId }
function useFocus({ cue, facts, place = 'feedback' }: Cue) {
  const news = useNews()
  const [act] = useState(() => (cue && news ? choose(cue, facts) : undefined))
  const [line] = useState(() => (act && place === 'feedback' ? lineFor(act) : undefined))
  const here = Boolean(cue) && (news || place !== 'feedback') && shows(place, act)
  return { news, here, line, focus: here && cue && <Focus place={place} cue={cue} facts={facts} className={s.focus} /> }
}

/** Something was done or understood. Never looks like a button: no box, no fill to press, a drawn check mark and centred words. */
export function Success({ children, compact, name, ...cue }: { children: ReactNode; compact?: boolean; /** What it is about, on a line of its own across the whole panel. */ name?: string } & Cue) {
  const { news, here, line, focus } = useFocus(cue)
  return (
    <div className={cx(s.success, compact && s.compact, here && s.told)} data-news={news}>
      <svg className={s.tick} viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="18" /><path d="M12 20.5l5.5 5.5L28.5 14.5" pathLength="1" /></svg>
      <div>{here && line && <p className={s.lead}>{line}</p>}{children}</div>
      {focus}
      {name && <p className={s.name}>{name}</p>}
    </div>
  )
}

/** A small answer: the arrow turns once to catch the eye, and stays right under the explanation. The second half of a double tap on the check button does not count. */
export const Retry = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className={s.retry} onClick={(e) => { if (e.detail < 2) onClick() }}><Icon name="reset" size={20} /><span>ניסיון נוסף</span></button>
)

/** What went differently, and right next to it another try. */
export function Hint({ children, onRetry, ...cue }: { children: ReactNode; onRetry?: () => void } & Cue) {
  const { here, line, focus } = useFocus(cue)
  return (
    <div className={cx(s.hint, here && s.told)}>
      <div className={s.said}>
        {/* The encouragement belongs to the explanation, with or without him. */}
        <div className={s.words}>{line && <p>{line}</p>}{children}</div>
        {onRetry && <Retry onClick={onRetry} />}
      </div>
      {focus}
    </div>
  )
}

/** One line about one item in a list. */
export const Note = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <p className={cx(s.note, ok && s.ok)}><Icon name={ok ? 'check' : 'close'} size={20} /><span>{children}</span></p>
)

/** Holds the answer to a check. It is announced, and scrolled into view only when it appeared outside it. One that was here when the screen opened takes neither the page nor the focus. */
export function Result({ show, children }: { show: boolean; children: ReactNode }) {
  return <div aria-live="polite">{show && <Arriving>{children}</Arriving>}</div>
}
function Arriving({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const news = useNews()
  useEffect(() => { if (news) { box.current?.focus({ preventScroll: true }); bring(box.current) } }, [news])
  return <div ref={box} tabIndex={-1} className={s.result}>{children}</div>
}

/** Marking something as done. Once done it is a statement, and taking it back is a quiet side option. */
export const DoneMark = ({ done, mark, text, onToggle }: { done: boolean; mark: string; text: string; onToggle: () => void }) => (
  <div className={s.mark}>
    <div aria-live="polite">{done && <Success compact>{text}</Success>}</div>
    <Button variant={done ? 'text' : 'quiet'} onClick={onToggle}>{done ? 'לבטל את הסימון' : mark}</Button>
  </div>
)
