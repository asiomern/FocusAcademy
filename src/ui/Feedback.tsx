import { useEffect, useRef, type ReactNode } from 'react'
import { bring } from '../lib/scroll'
import { Button } from './Button'
import { cx } from './cx'
import { Icon } from './Icon'
import s from './Feedback.module.css'

/** Something was done or understood. Never looks like a button: no box, no fill to press, a drawn check mark and centred words. */
export const Success = ({ children, compact }: { children: ReactNode; compact?: boolean }) => (
  <div className={cx(s.success, compact && s.compact)}>
    <svg className={s.tick} viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="18" /><path d="M12 20.5l5.5 5.5L28.5 14.5" pathLength="1" /></svg>
    <div>{children}</div>
  </div>
)

/** A small answer: the arrow turns once to catch the eye, and stays right under the explanation. */
export const Retry = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className={s.retry} onClick={onClick}><Icon name="reset" size={20} /><span>ניסיון נוסף</span></button>
)

/** What went differently, and right next to it another try. */
export const Hint = ({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) => (
  <div className={s.hint}><div className={s.words}>{children}</div>{onRetry && <Retry onClick={onRetry} />}</div>
)

/** One line about one item in a list. */
export const Note = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <p className={cx(s.note, ok && s.ok)}><Icon name={ok ? 'check' : 'close'} size={20} /><span>{children}</span></p>
)

/** Holds the answer to a check. It is announced, and scrolled into view only when it appeared outside it. */
export function Result({ show, children }: { show: boolean; children: ReactNode }) {
  return <div aria-live="polite">{show && <Arriving>{children}</Arriving>}</div>
}
function Arriving({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { box.current?.focus({ preventScroll: true }); bring(box.current) }, [])
  return <div ref={box} tabIndex={-1} className={s.result}>{children}</div>
}

/** Marking something as done. Once done it is a statement, and taking it back is a quiet side option. */
export const DoneMark = ({ done, mark, text, onToggle }: { done: boolean; mark: string; text: string; onToggle: () => void }) => (
  <div className={s.mark}>
    <div aria-live="polite">{done && <Success compact>{text}</Success>}</div>
    <Button variant={done ? 'text' : 'quiet'} onClick={onToggle}>{done ? 'לבטל את הסימון' : mark}</Button>
  </div>
)
