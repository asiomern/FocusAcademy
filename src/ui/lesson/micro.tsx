import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Dial, RecapCard, Step, Tone } from '../../content/types'
import { DIAL_MAX, levelOf, toneName, toneOf, type Dials } from '../../lib/exposure'
import { bringBack } from '../../lib/scroll'
import { answered } from '../../mascot/director'
import { Button } from '../Button'
import { CheckAnswer } from '../CheckAnswer'
import { Segmented, Slide } from '../Controls'
import { cx } from '../cx'
import { useRemembered } from '../Entry'
import { Hint, Note, Result, Success } from '../Feedback'
import { Options } from '../Options'
import { QuestionVisual } from './QuestionVisual'
import { RecapCards, RecapPeek } from './Recap'
import { StepFrame } from './StepFrame'
import { REST, Task, useGoals } from './Task'
import { Exposed, Journey, Opening, Shutter } from './Visuals'
import s from './micro.module.css'

type Props<T extends Step['type']> = { step: Extract<Step, { type: T }>; onSolved: () => void }

const ToneTag = ({ tone }: { tone: Tone }) => <p className={s.tone} data-tone={tone}>{toneName[tone]}</p>

export function CapStep({ step, onSolved }: Props<'cap'>) {
  const [on, setOn] = useRemembered('cap', true)
  const [tried, setTried] = useRemembered('tried', false)
  const [moves, setMoves] = useState(false)
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={tried}
      stage={<><Exposed level={on ? -9 : 0} unveil /><Journey cap={on} moves={moves} /></>}
      controls={<div className={s.press}><Button variant={on ? 'primary' : 'on'} onClick={() => { setOn(!on); setTried(true); setMoves(true); onSolved() }}>{on ? 'להוריד את המכסה' : 'להחזיר את המכסה'}</Button></div>}
      note={on ? step.on : step.off} />
  )
}

export function JourneyStep({ step, onSolved }: Props<'journey'>) {
  const [at, setAt] = useRemembered('station', 0)
  const [seen, setSeen] = useRemembered('seen', [0])
  const all = seen.length === step.parts.length
  const visit = (i: number) => {
    setAt(i)
    if (seen.includes(i)) return
    setSeen([...seen, i])
    if (seen.length + 1 === step.parts.length) onSolved()
  }
  return (
    <StepFrame title={step.title} action={step.action} principle={step.principle} revealed={all}
      stage={<Journey part={at} />}
      controls={<Segmented label="תחנות בדרך של האור" hideLabel value={at} onChange={visit} options={step.parts.map((p, i) => ({ value: i, label: p.name }))} />}
      note={step.parts[at].text} />
  )
}

const DIALS: Record<Dial, { label: string; low: string; high: string }> = {
  light: { label: 'כמה אור מגיע לחיישן', low: 'מעט', high: 'הרבה' },
  opening: { label: 'גודל הפתח', low: 'קטן', high: 'גדול' },
  time: { label: 'זמן פתוח', low: 'קצר', high: 'ארוך' },
}

const Shot = ({ level }: { level: number }) => <div className={s.photo}><Exposed level={level} /><ToneTag tone={toneOf(level)} /></div>

/** The parts of the camera that change the photo, and a slider for each. The step decides when the photo itself follows. */
function useDials(dials: Dial[], start: Dials, onMove?: (next: Dials) => void, locked?: boolean) {
  const [values, setValues] = useRemembered('dials', start)
  const level = levelOf(values)
  const mechanisms = dials.filter((d) => d !== 'light')
  const move = (next: Dials) => { setValues(next); onMove?.(next) }
  return {
    values, setValues, level, tone: toneOf(level),
    parts: mechanisms.length > 0 && (
      <div className={cx(s.parts, mechanisms.length > 1 && s.two)}>{mechanisms.map((d) => <div key={d}>{d === 'opening' ? <Opening size={values.opening!} /> : <Shutter length={values.time!} />}</div>)}</div>
    ),
    controls: <div className={cx(s.dials, dials.length > 1 && s.two)}>{dials.map((d) => <Slide key={d} {...DIALS[d]} locked={locked} max={DIAL_MAX} value={values[d]!} onChange={(v) => move({ ...values, [d]: v })} />)}</div>,
  }
}

export function ExposeStep({ step, onSolved }: Props<'expose'>) {
  const { done, attempt, all } = useGoals(step.goals.length, onSolved)
  const dials = useDials(step.dials, step.start, (next) => {
    const tone = toneOf(levelOf(next)), size = next.opening ?? 2
    attempt((i) => { const g = step.goals[i]; return g.tone === tone && (!g.opening || (g.opening === 'big' ? size > 2 : size < 2)) }, REST)
  })
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={all}
      task={<Task goals={step.goals} done={done} />} stage={<><Shot level={dials.level} />{dials.parts}</>} controls={dials.controls} note={step.notes[dials.tone]} />
  )
}

const GOOD_MS = 1100

/** The learner is the shutter: light gathers for as long as the button is held. */
export function HoldStep({ step, onSolved }: Props<'hold'>) {
  const { done, attempt, all } = useGoals(step.goals.length, onSolved)
  const [open, setOpen] = useState(false)
  const [taken, setTaken] = useRemembered('taken', 0)
  const [ms, setMs] = useState(taken)
  const began = useRef(0), frame = useRef(0)
  const level = (t: number) => (t <= 0 ? -9 : Math.max(-6, Math.log2(t / GOOD_MS) * 1.6))
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const press = () => {
    if (began.current) return
    began.current = performance.now()
    setOpen(true); setMs(0)
    const tick = () => { if (!began.current) return; setMs(performance.now() - began.current); frame.current = requestAnimationFrame(tick) }
    frame.current = requestAnimationFrame(tick)
  }
  const release = () => {
    if (!began.current) return
    const held = performance.now() - began.current
    began.current = 0
    cancelAnimationFrame(frame.current)
    setMs(held); setTaken(held); setOpen(false)
    const tone = toneOf(level(held))
    attempt((i) => step.goals[i].tone === tone)
  }
  const key = (e: KeyboardEvent, act: () => void) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act() } }
  const shot = ms > 0 && !open
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={all} task={<Task goals={step.goals} done={done} />}
      stage={<><div className={s.photo}><Exposed level={level(ms)} />{shot && <ToneTag tone={toneOf(level(ms))} />}</div><Shutter live={{ open, share: ms / (GOOD_MS * 2.5) }} /></>}
      controls={<button type="button" className={s.hold} data-open={open}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press() }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
        onKeyDown={(e) => key(e, press)} onKeyUp={(e) => key(e, release)} onBlur={release} onContextMenu={(e) => e.preventDefault()}>{open ? 'האור נכנס. משחררים כדי לסגור' : 'לוחצים ומחזיקים'}</button>}
      note={shot ? step.notes[toneOf(level(ms))] : open ? 'האור מצטבר על החיישן.' : 'הווילון סגור, והחיישן בחושך.'} />
  )
}

/** A check, not a playground: the photo keeps still while the learner decides, and shows the outcome only after checking. */
export function FixStep({ step, onSolved }: Props<'fix'>) {
  const [result, setResult] = useRemembered<'right' | 'dark' | 'bright' | 'wrongDial' | undefined>('result', undefined)
  const [taken, setTaken] = useRemembered('taken', step.start)
  const [misses, setMisses] = useRemembered('misses', 0)
  const judge = (ok: boolean) => { answered(ok, misses); if (!ok) setMisses(misses + 1) }
  const controls = useRef<HTMLFieldSetElement>(null)
  const dials = useDials(step.dials, step.start, () => setResult(undefined), result === 'right')
  const moved = step.dials.some((d) => dials.values[d] !== taken[d])
  const check = () => {
    const other = step.dials.find((d) => d !== step.use && dials.values[d] !== step.start[d])
    if (other) { judge(false); setResult('wrongDial'); dials.setValues({ ...dials.values, [other]: step.start[other] }); return }
    setTaken(dials.values)
    judge(dials.tone === 'right')
    setResult(dials.tone)
    if (dials.tone === 'right') onSolved()
  }
  return (
    <StepFrame title={step.title} action={step.action} stage={<><Shot level={levelOf(taken)} />{dials.parts}</>}
      controls={<fieldset ref={controls} className={s.plain} disabled={result === 'right'}>{dials.controls}</fieldset>}>
      {!result && <div className={s.decide}><Button wide disabled={!moved} onClick={check}>לבדוק את התשובה</Button><p>קודם מחליטים, ואז בודקים. התמונה תשתנה רק אחרי הבדיקה.</p></div>}
      <Result show={Boolean(result)}>
        {result === 'right' ? <Success cue="right">{step.right}</Success>
          : <Hint cue="wrong" facts={{ misses }} onRetry={() => { flushSync(() => setResult(undefined)); bringBack(controls.current) }}><p>{result === 'wrongDial' ? step.wrongDial : result && step.still[result]}</p></Hint>}
      </Result>
    </StepFrame>
  )
}

/** Openers for a first miss. From the second one the panel opens with its own encouragement. The step picks one, so the same line does not come back every time. */
const GENTLE = ['לא בדיוק, וזה בסדר.', 'רגע, ננסה להסתכל על זה אחרת.', 'עוד לא, ובשביל זה מנסים.']
const Recall = ({ cards }: { cards: RecapCard[] }) => <><p className={s.recall} data-beside>רגע לפני שממשיכים: מה נשאר איתנו מהשיעור הקודם?</p><RecapPeek cards={cards} /></>

/** A wrong answer gets a reason, another picture and another try. The answer itself is told after the second miss. */
export function CheckStep({ step, onSolved }: Props<'check'>) {
  const id = useId()
  const [picked, setPicked] = useRemembered<number | undefined>('picked', undefined)
  const [checked, setChecked] = useRemembered('checked', false)
  const [misses, setMisses] = useRemembered('misses', 0)
  const answers = useRef<HTMLDivElement>(null)
  const ok = picked === step.answer
  const wrong = checked && !ok
  const check = () => { answered(ok, misses); setChecked(true); if (ok) onSolved(); else { setMisses(misses + 1); if (misses) onSolved() } }
  return (
    <div className={s.question} data-ask>
      {step.recall && <Recall cards={step.recall} />}
      <h2 id={id} tabIndex={-1} data-step-title>{step.question}</h2>
      {step.visual && <div className={cx(s.visual, step.recall && s.low)}><QuestionVisual visual={step.visual} /></div>}
      <div ref={answers}><Options name={id} labelledBy={id} options={step.options.map((o) => o.text)} pictures={step.options.map((o) => o.picture)} value={picked} onChange={setPicked} disabled={checked}
        marks={checked ? step.options.map((_, i) => (i === picked ? (ok ? 'ok' : 'miss') : undefined)) : undefined} /></div>
      {!checked && <CheckAnswer className={s.act} picked={picked} ready={picked !== undefined} onCheck={check} />}
      <Result show={checked}>
        {ok ? <Success cue="right">{step.right}</Success> : (
          <>
            <Hint cue="wrong" facts={{ misses }} onRetry={() => { flushSync(() => { setChecked(false); setPicked(undefined) }); bringBack(answers.current) }}>
              <p>{misses < 2 && GENTLE[(step.question.length + misses) % GENTLE.length]} {wrong && step.options[picked!].why}</p>
              {misses > 1 && <p><b>התשובה היא: {step.options[step.answer].text}.</b> {step.right.replace(/^[^!]*! /, '')}</p>}
            </Hint>
            {step.help && <div className={s.help}><p>{step.help.text}</p><div className={s.visual}><QuestionVisual visual={step.help.visual} /></div></div>}
          </>
        )}
      </Result>
    </div>
  )
}

export function MatchStep({ step, onSolved }: Props<'match'>) {
  const [picks, setPicks] = useRemembered<number[]>('picks', step.items.map(() => -1))
  const [checked, setChecked] = useRemembered('checked', false)
  const list = useRef<HTMLUListElement>(null)
  const right = step.items.map((x, i) => picks[i] === x.answer)
  const all = right.every(Boolean)
  const [kept, setKept] = useRemembered<number[]>('kept', [])
  const [misses, setMisses] = useRemembered('misses', 0)
  const retry = () => {
    const wrong = right.indexOf(false)
    flushSync(() => { setChecked(false); setKept(right.flatMap((x, i) => (x ? [i] : []))); setPicks(picks.map((p, i) => (right[i] ? p : -1))) })
    bringBack(list.current!.children[wrong] as HTMLElement)
  }
  return (
    <div className={s.question} data-ask>
      {step.recall && <Recall cards={step.recall} />}
      <h2 tabIndex={-1} data-step-title>{step.title}</h2>
      <p className={s.action}>{step.action}</p>
      <ul ref={list} className={cx(s.items, step.items.some((x) => x.picture) && s.pictures)}>
        {step.items.map((x, i) => (
          <li key={i} data-mark={checked ? (right[i] ? 'ok' : 'miss') : undefined}>
            {x.picture && <QuestionVisual visual={x.picture} />}
            {x.text && <p>{x.text}</p>}
            <fieldset disabled={checked || (picks[i] >= 0 && kept.includes(i))}><Segmented label={x.text ?? `המחשה ${i + 1}`} hideLabel value={picks[i]} onChange={(v) => setPicks(picks.map((p, n) => (n === i ? v : p)))} options={step.choices.map((label, value) => ({ value, label }))} /></fieldset>
            {checked && <Note ok={right[i]}>{x.why}</Note>}
          </li>
        ))}
      </ul>
      <Result show={checked}>
        {all ? <Success cue="right">{step.right}</Success> : <Hint cue="wrong" facts={{ misses }} onRetry={retry}><p>{right.some(Boolean) ? 'חלק כבר במקום, וזה נשאר. את השאר ננסה שוב, אחרי מבט בהסבר.' : 'עוד לא, ובשביל זה מנסים. מציצים בהסבר, וננסה שוב.'}</p></Hint>}
      </Result>
      {!checked && <CheckAnswer className={s.act} picked={picks} ready={!picks.includes(-1)} onCheck={() => { answered(all, misses); setChecked(true); if (all) onSolved(); else setMisses(misses + 1) }} />}
    </div>
  )
}

export function OrderStep({ step, onSolved }: Props<'order'>) {
  const [order, setOrder] = useRemembered<number[]>('order', [])
  const [result, setResult] = useRemembered<boolean | undefined>('result', undefined)
  const [misses, setMisses] = useRemembered('misses', 0)
  const list = useRef<HTMLDivElement>(null)
  const full = order.length === step.items.length
  return (
    <div className={s.question} data-ask>
      <h2 tabIndex={-1} data-step-title>{step.title}</h2>
      <p className={s.action}>{step.action}</p>
      <div ref={list} className={s.order}>
        {step.items.map((item, i) => {
          const place = order.indexOf(i)
          return <button key={item} type="button" aria-pressed={place >= 0} disabled={result !== undefined} onClick={() => setOrder(place >= 0 ? order.filter((x) => x !== i) : [...order, i])}><b>{place >= 0 && place + 1}</b>{item}{place >= 0 && <span className="sr-only">, במקום {place + 1}</span>}</button>
        })}
      </div>
      <Result show={result !== undefined}>
        {result ? <Success cue="right">{step.right}</Success>
          : <><Hint cue="wrong" facts={{ misses }} onRetry={() => { flushSync(() => { setOrder([]); setResult(undefined) }); bringBack(list.current) }}><p>{step.wrong}</p></Hint><div className={s.visual}><Journey part={0} /></div></>}
      </Result>
      {result === undefined && <CheckAnswer className={s.act} picked={order} ready={full} onCheck={() => { const ok = order.every((x, i) => x === step.answer[i]); answered(ok, misses); setResult(ok); if (ok) onSolved(); else setMisses(misses + 1) }} />}
    </div>
  )
}

export const RememberStep = ({ step }: { step: Extract<Step, { type: 'remember' }> }) => (
  <div className={s.remember}>
    <h2 tabIndex={-1} data-step-title>{step.message}</h2>
    <RecapCards cards={step.cards} />
    <p>{step.next}</p>
  </div>
)
