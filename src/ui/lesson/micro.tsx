import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { Dial, Step, Tone } from '../../content/types'
import { DIAL_MAX, levelOf, toneName, toneOf, type Dials } from '../../lib/exposure'
import { Button } from '../Button'
import { Segmented, Slide } from '../Controls'
import { cx } from '../cx'
import { Icon } from '../Icon'
import { Options } from '../Options'
import { QuestionVisual } from './QuestionVisual'
import { StepFrame } from './StepFrame'
import { Exposed, Journey, Opening, Shutter } from './Visuals'
import s from './micro.module.css'

type Props<T extends Step['type']> = { step: Extract<Step, { type: T }>; onSolved: () => void }

const Verdict = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <p className={cx(s.verdict, ok ? s.ok : s.miss)}><Icon name={ok ? 'check' : 'reset'} size={22} /><span>{children}</span></p>
)
const Goals = ({ goals, reached }: { goals: { text: string }[]; reached: number[] }) => (
  <ul className={s.goals}>{goals.map((g, i) => <li key={g.text} data-done={reached.includes(i)}><i>{reached.includes(i) && <Icon name="check" size={16} />}</i>{g.text}{reached.includes(i) && <span className="sr-only">, הושלם</span>}</li>)}</ul>
)
const ToneTag = ({ tone }: { tone: Tone }) => <p className={s.tone} data-tone={tone}>{toneName[tone]}</p>

/** Remembers which goals were reached and reports once all of them were. */
function useGoals(count: number, onSolved: () => void) {
  const [reached, setReached] = useState<number[]>([])
  const reach = (hits: number[]) => {
    const all = [...new Set([...reached, ...hits])]
    if (all.length === reached.length) return
    setReached(all)
    if (all.length === count) onSolved()
  }
  return { reached, reach, all: reached.length === count }
}

export function CapStep({ step, onSolved }: Props<'cap'>) {
  const [on, setOn] = useState(true)
  const [tried, setTried] = useState(false)
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={tried}
      stage={<><Exposed level={on ? -9 : 0} /><Journey cap={on} /></>}
      controls={<div className={s.press}><Button variant={tried ? 'quiet' : 'primary'} onClick={() => { setOn(!on); setTried(true); onSolved() }}>{on ? 'להוריד את המכסה' : 'להחזיר את המכסה'}</Button></div>}
      note={on ? step.on : step.off} />
  )
}

export function JourneyStep({ step, onSolved }: Props<'journey'>) {
  const [at, setAt] = useState(0)
  const { reach, all } = useGoals(step.parts.length, onSolved)
  useEffect(() => reach([0]), [])
  return (
    <StepFrame title={step.title} action={step.action} principle={step.principle} revealed={all}
      stage={<Journey part={at} />}
      controls={<Segmented label="תחנות בדרך של האור" hideLabel value={at} onChange={(i) => { setAt(i); reach([i]) }} options={step.parts.map((p, i) => ({ value: i, label: p.name }))} />}
      note={step.parts[at].text} />
  )
}

const DIALS: Record<Dial, { label: string; low: string; high: string }> = {
  light: { label: 'כמה אור מגיע לחיישן', low: 'מעט', high: 'הרבה' },
  opening: { label: 'גודל הפתח', low: 'קטן', high: 'גדול' },
  time: { label: 'זמן פתוח', low: 'קצר', high: 'ארוך' },
}

/** The photo, the parts of the camera that change it, and a slider for each. */
function useDials(dials: Dial[], start: Dials, onMove?: (next: Dials) => void) {
  const [values, setValues] = useState(start)
  const level = levelOf(values)
  const mechanisms = dials.filter((d) => d !== 'light')
  const move = (next: Dials) => { setValues(next); onMove?.(next) }
  return {
    values, setValues, level, tone: toneOf(level),
    stage: (
      <>
        <div className={s.photo}><Exposed level={level} /><ToneTag tone={toneOf(level)} /></div>
        {mechanisms.length > 0 && <div className={cx(s.parts, mechanisms.length > 1 && s.two)}>{mechanisms.map((d) => <div key={d}>{d === 'opening' ? <Opening size={values.opening!} /> : <Shutter length={values.time!} />}</div>)}</div>}
      </>
    ),
    controls: <div className={cx(s.dials, dials.length > 1 && s.two)}>{dials.map((d) => <Slide key={d} {...DIALS[d]} max={DIAL_MAX} value={values[d]!} onChange={(v) => move({ ...values, [d]: v })} />)}</div>,
  }
}

export function ExposeStep({ step, onSolved }: Props<'expose'>) {
  const { reached, reach, all } = useGoals(step.goals.length, onSolved)
  const dials = useDials(step.dials, step.start, (next) => {
    const tone = toneOf(levelOf(next)), size = next.opening ?? 2
    reach(step.goals.flatMap((g, i) => (g.tone === tone && (!g.opening || (g.opening === 'big' ? size > 2 : size < 2)) ? [i] : [])))
  })
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={all}
      stage={dials.stage} controls={dials.controls} note={step.notes[dials.tone]}>
      <Goals goals={step.goals} reached={reached} />
    </StepFrame>
  )
}

const GOOD_MS = 1100

/** The learner is the shutter: light gathers for as long as the button is held. */
export function HoldStep({ step, onSolved }: Props<'hold'>) {
  const { reached, reach, all } = useGoals(step.goals.length, onSolved)
  const [open, setOpen] = useState(false)
  const [ms, setMs] = useState(0)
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
    setMs(held); setOpen(false)
    const tone = toneOf(level(held))
    reach(step.goals.flatMap((g, i) => (g.tone === tone ? [i] : [])))
  }
  const key = (e: KeyboardEvent, act: () => void) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act() } }
  const taken = ms > 0 && !open
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={all}
      stage={<><div className={s.photo}><Exposed level={level(ms)} />{taken && <ToneTag tone={toneOf(level(ms))} />}</div><Shutter live={{ open, share: ms / (GOOD_MS * 2.5) }} /></>}
      controls={<button type="button" className={s.hold} data-open={open}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press() }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
        onKeyDown={(e) => key(e, press)} onKeyUp={(e) => key(e, release)} onBlur={release} onContextMenu={(e) => e.preventDefault()}>{open ? 'האור נכנס. משחררים כדי לסגור' : 'לוחצים ומחזיקים'}</button>}
      note={taken ? step.notes[toneOf(level(ms))] : open ? 'האור מצטבר על החיישן.' : 'הווילון סגור, והחיישן בחושך.'}>
      <Goals goals={step.goals} reached={reached} />
    </StepFrame>
  )
}

export function FixStep({ step, onSolved }: Props<'fix'>) {
  const [result, setResult] = useState<'right' | 'dark' | 'bright' | 'wrongDial'>()
  const dials = useDials(step.dials, step.start, () => setResult(undefined))
  const check = () => {
    const other = step.dials.find((d) => d !== step.use && dials.values[d] !== step.start[d])
    if (other) { setResult('wrongDial'); dials.setValues({ ...dials.values, [other]: step.start[other] }) }
    else { setResult(dials.tone); if (dials.tone === 'right') onSolved() }
  }
  return (
    <StepFrame title={step.title} action={step.action} stage={dials.stage} controls={dials.controls}>
      <div>{result !== 'right' && <Button wide onClick={check}>לבדוק את התשובה</Button>}</div>
      <div aria-live="polite">{result && <Verdict ok={result === 'right'}>{result === 'right' ? step.right : result === 'wrongDial' ? step.wrongDial : step.still[result]}</Verdict>}</div>
    </StepFrame>
  )
}

/** Openers for a wrong answer. The step picks one, so the same line does not come back every time. */
const GENTLE = ['לא בדיוק, וזה בסדר.', 'רגע, ננסה להסתכל על זה אחרת.', 'עוד לא, ובשביל זה מנסים.']
const Recall = () => <p className={s.recall}>רגע לפני שממשיכים: מה נשאר איתנו מהשיעור הקודם?</p>

/** A wrong answer gets a reason, another picture and another try. The answer itself is told after the second miss. */
export function CheckStep({ step, onSolved }: Props<'check'>) {
  const id = useId()
  const [picked, setPicked] = useState<number>()
  const [checked, setChecked] = useState(false)
  const [misses, setMisses] = useState(0)
  const ok = picked === step.answer
  const wrong = checked && !ok
  const check = () => { setChecked(true); if (ok) onSolved(); else { setMisses(misses + 1); if (misses) onSolved() } }
  return (
    <div className={s.question}>
      {step.recall && <Recall />}
      <h2 id={id} tabIndex={-1} data-step-title>{step.question}</h2>
      {step.visual && <div className={s.visual}><QuestionVisual visual={step.visual} /></div>}
      <Options name={id} labelledBy={id} options={step.options.map((o) => o.text)} pictures={step.options.map((o) => o.picture)} value={picked} onChange={setPicked} disabled={checked}
        marks={checked ? step.options.map((_, i) => (i === picked ? (ok ? 'ok' : 'miss') : undefined)) : undefined} />
      {!checked && <div className={s.act}><Button wide onClick={check} disabled={picked === undefined}>לבדוק את התשובה</Button></div>}
      <div aria-live="polite">
        {checked && ok && <Verdict ok>{step.right}</Verdict>}
        {wrong && (
          <div className={s.help}>
            <Verdict ok={false}>{GENTLE[(step.question.length + misses) % GENTLE.length]} {step.options[picked!].why}</Verdict>
            {step.help && <><p>{step.help.text}</p><div className={s.visual}><QuestionVisual visual={step.help.visual} /></div></>}
            {misses > 1 && <p><b>התשובה היא: {step.options[step.answer].text}.</b> {step.right.replace(/^[^!]*! /, '')}</p>}
          </div>
        )}
      </div>
      {wrong && <div className={s.act}><Button wide onClick={() => { setChecked(false); setPicked(undefined) }}>לנסות שוב</Button></div>}
    </div>
  )
}

export function MatchStep({ step, onSolved }: Props<'match'>) {
  const [picks, setPicks] = useState<number[]>(step.items.map(() => -1))
  const [checked, setChecked] = useState(false)
  const right = step.items.map((x, i) => picks[i] === x.answer)
  const all = right.every(Boolean)
  return (
    <div className={s.question}>
      {step.recall && <Recall />}
      <h2 tabIndex={-1} data-step-title>{step.title}</h2>
      <p className={s.action}>{step.action}</p>
      <ul className={cx(s.items, step.items.some((x) => x.picture) && s.pictures)}>
        {step.items.map((x, i) => (
          <li key={i} data-mark={checked ? (right[i] ? 'ok' : 'miss') : undefined}>
            {x.picture && <QuestionVisual visual={x.picture} />}
            {x.text && <p>{x.text}</p>}
            <fieldset disabled={checked}><Segmented label={x.text ?? `המחשה ${i + 1}`} hideLabel value={picks[i]} onChange={(v) => setPicks(picks.map((p, n) => (n === i ? v : p)))} options={step.choices.map((label, value) => ({ value, label }))} /></fieldset>
            {checked && <Verdict ok={right[i]}>{x.why}</Verdict>}
          </li>
        ))}
      </ul>
      <div aria-live="polite">{checked && <Verdict ok={all}>{all ? step.right : 'חלק כבר במקום, וזה נשאר. את השאר ננסה שוב, אחרי מבט בהסבר.'}</Verdict>}</div>
      <div className={s.act}>
        {!checked && <Button wide disabled={picks.includes(-1)} onClick={() => { setChecked(true); if (all) onSolved() }}>לבדוק את התשובה</Button>}
        {checked && !all && <Button wide onClick={() => { setChecked(false); setPicks(picks.map((p, i) => (right[i] ? p : -1))) }}>לנסות שוב</Button>}
      </div>
    </div>
  )
}

export function OrderStep({ step, onSolved }: Props<'order'>) {
  const [order, setOrder] = useState<number[]>([])
  const [result, setResult] = useState<boolean>()
  const full = order.length === step.items.length
  return (
    <div className={s.question}>
      <h2 tabIndex={-1} data-step-title>{step.title}</h2>
      <p className={s.action}>{step.action}</p>
      <div className={s.order}>
        {step.items.map((item, i) => {
          const place = order.indexOf(i)
          return <button key={item} type="button" aria-pressed={place >= 0} disabled={result !== undefined} onClick={() => setOrder(place >= 0 ? order.filter((x) => x !== i) : [...order, i])}><b>{place >= 0 && place + 1}</b>{item}{place >= 0 && <span className="sr-only">, במקום {place + 1}</span>}</button>
        })}
      </div>
      <div aria-live="polite">{result !== undefined && <Verdict ok={result}>{result ? step.right : step.wrong}</Verdict>}{result === false && <div className={s.visual}><Journey part={0} /></div>}</div>
      <div className={s.act}>
        {result === undefined && <Button wide disabled={!full} onClick={() => { const ok = order.every((x, i) => x === step.answer[i]); setResult(ok); if (ok) onSolved() }}>לבדוק את התשובה</Button>}
        {result === false && <Button wide onClick={() => { setOrder([]); setResult(undefined) }}>לנסות שוב</Button>}
      </div>
    </div>
  )
}

export const RememberStep = ({ step }: { step: Extract<Step, { type: 'remember' }> }) => (
  <div className={s.remember}>
    {step.visual && <QuestionVisual visual={step.visual} />}
    <div>
      <p className={s.recall}>מה לוקחים מכאן</p>
      <h2 tabIndex={-1} data-step-title>{step.message}</h2>
      <p>{step.next}</p>
    </div>
  </div>
)
