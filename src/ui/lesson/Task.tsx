import { useEffect, useRef, useState } from 'react'
import { tell } from '../../mascot/director'
import { useRemembered } from '../Entry'
import { Icon } from '../Icon'
import s from './Task.module.css'

/** A slider that only passes through the right spot does not count. It has to rest there. */
export const REST = 450

/** Goals are met one at a time, in order. `attempt` gets the test for the current goal, and reports once all were met. */
export function useGoals(count: number, onSolved?: () => void) {
  const [done, setDone] = useRemembered('goals', 0)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const attempt = (hit: (goal: number) => boolean, rest = 0) => {
    clearTimeout(timer.current)
    if (done === count || !hit(done)) return
    timer.current = window.setTimeout(() => { setDone(done + 1); if (done + 1 === count) onSolved?.(); else tell('step', 'goal') }, rest)
  }
  return { done, attempt, all: done === count }
}

/** What to aim for, shown before the control that does it. Always the same height, so nothing moves under the finger. */
export function Task({ goals, done }: { goals: { text: string }[]; done: number }) {
  const all = done === goals.length
  const [before] = useState(done)
  return (
    <div className={s.task} data-all={all} aria-live="polite">
      <div className={s.marks} aria-hidden>{goals.map((g, i) => <i key={g.text} data-state={i < done ? 'done' : i === done ? 'now' : 'ahead'}>{i < done && <Icon name="check" size={16} />}</i>)}</div>
      <p key={done} data-before={done > 0 && done === before}><small>{all ? 'הצלחת!' : `${done ? 'הצלחת! ' : ''}משימה ${done + 1} מתוך ${goals.length}`}</small>{all ? 'ההסבר מחכה כאן למטה.' : goals[done].text}</p>
    </div>
  )
}
