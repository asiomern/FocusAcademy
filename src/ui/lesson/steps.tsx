import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { images } from '../../content/images'
import { missions, quizzes } from '../../content/practice'
import type { GuidePart, RingNote, Situation, Step } from '../../content/types'
import { useGear } from '../../lib/course'
import { depthOfField, shutterFor } from '../../lib/optics'
import { usePreload } from '../../lib/preload'
import { bringBack } from '../../lib/scroll'
import { answered } from '../../mascot/director'
import { actions } from '../../lib/store'
import { ApertureRing } from '../ApertureRing'
import { Button } from '../Button'
import { CheckAnswer } from '../CheckAnswer'
import { CompareFrame } from '../Compare'
import { Segmented } from '../Controls'
import { cx } from '../cx'
import { DepthScene } from '../DepthScene'
import { Hint, Result, Success } from '../Feedback'
import { Icon } from '../Icon'
import { Pager } from '../Pager'
import { MissionDone } from '../MissionDone'
import { Photo } from '../Photo'
import { QuizView, type QuizPlace } from '../QuizView'
import { ApertureBlades } from './ApertureBlades'
import { ApertureLight } from './ApertureLight'
import { CameraDisplay } from './CameraDisplay'
import { DepthDiagram } from './DepthDiagram'
import { LightBalance } from './LightBalance'
import { Marked } from './Marked'
import { ShutterTime } from './ShutterTime'
import { SideView } from './SideView'
import { StepFrame } from './StepFrame'
import { REST, Task, useGoals } from './Task'
import s from './steps.module.css'

type Of<T extends Step['type']> = Extract<Step, { type: T }>

const noteAt = (notes: RingNote[], at: number) => notes.findLast((n) => n.from <= at)?.text

/** Ring position plus whether the learner has touched it yet. */
function useRing(start: number, onTurn?: (index: number) => void) {
  const { lens } = useGear()
  const [value, setValue] = useState(start)
  const [moved, setMoved] = useState(false)
  const index = Math.round(value)
  const ring = <ApertureRing stops={lens.stops} value={value} onChange={(next) => { setValue(next); onTurn?.(Math.round(next)); if (Math.round(next) !== start) setMoved(true) }} />
  return { value, index, stop: lens.stops[index], moved, ring }
}

const Readout = ({ items }: { items: { label: string; value: string }[] }) => (
  <dl className={s.readout}>{items.map((x) => <div key={x.label}><dt>{x.label}</dt><dd><bdi>{x.value}</bdi></dd></div>)}</dl>
)

export const IntroStep = ({ step }: { step: Of<'intro'> }) => (
  <StepFrame title={step.title} action={step.lead} caption={step.caption}
    stage={<CompareFrame beforeLabel="f/16" afterLabel="f/1.4" before={<DepthScene value={7} className={s.fill} alt="האריה והענפים חדים" />} after={<DepthScene value={0} className={s.fill} alt="האריה חד, הענפים מטושטשים" />} />}>
    <div><h3 className={s.small}>בסוף השיעור תדעו</h3><ul className={s.outcomes}>{step.outcomes.map((o) => <li key={o}>{o}</li>)}</ul></div>
  </StepFrame>
)

export function ExploreStep({ step }: { step: Of<'explore'> }) {
  const { done, attempt, all } = useGoals(step.goals.length)
  const { value, index, stop, ring } = useRing(step.start, (at) => attempt((i) => at >= (step.goals[i].min ?? 0) && at <= (step.goals[i].max ?? 99), REST))
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={all} task={<Task goals={step.goals} done={done} />}
      stage={<DepthScene value={value} className={s.scene} />} controls={ring}
      note={<><strong className={s.stop} dir="ltr">f/{stop}</strong>{noteAt(step.notes, index)}</>} />
  )
}

export function MechanismStep({ step }: { step: Of<'mechanism'> }) {
  const { value, index, stop, moved, ring } = useRing(step.start)
  const { lens } = useGear()
  const width = lens.focalLength / stop
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={moved}
      stage={<div className={s.twoViews}><ApertureLight value={value} /><div><ApertureBlades value={value} /></div></div>} controls={ring} note={noteAt(step.notes, index)}>
      <Readout items={[{ label: 'צמצם', value: `f/${stop}` }, { label: 'קוטר הפתח', value: `כ‑${Math.round(width)} מ"מ` }, { label: 'אור', value: index ? `1/${2 ** index}` : 'הכול' }]} />
      <p className={s.only}>{step.light}</p>
    </StepFrame>
  )
}

const metres = (m: number) => (m === Infinity ? 'עד האופק' : m < 1 ? `כ‑${Math.round(m * 100)} ס"מ` : `כ‑${m.toFixed(1)} מ׳`)

export function DepthStep({ step }: { step: Of<'depth'> }) {
  const { value, stop, moved, ring } = useRing(step.start)
  const { lens } = useGear()
  const [distance, setDistance] = useState(step.distances[1])
  const [walked, setWalked] = useState(false)
  const depth = depthOfField(lens.focalLength, value, distance)
  const total = metres(depth.total)
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={moved && walked}
      stage={<DepthDiagram distance={distance} near={depth.near} far={depth.far} label={`מבט מהצד: מצולם במרחק ${distance} מטרים, אזור החדות ${total}`} />}
      controls={<>{ring}<Segmented label="המרחק מהמצולם" value={distance} onChange={(d) => { setDistance(d); setWalked(true) }} options={step.distances.map((d) => ({ value: d, label: `${d} מ׳` }))} /></>}
      note={noteAt(step.notes, Math.round(depth.total * 100))}>
      <Readout items={[{ label: 'צמצם', value: `f/${stop}` }, { label: 'מרחק', value: `${distance} מ׳` }, { label: 'אזור חד', value: total }]} />
    </StepFrame>
  )
}

export function ShutterStep({ step }: { step: Of<'shutter'> }) {
  const [at, setAt] = useState(step.start)
  const [seen, setSeen] = useState([step.start])
  const { parts, note } = step.speeds[at]
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={seen.length > 2}
      stage={<ShutterTime parts={parts} />}
      controls={<Segmented label="מהירות התריס, בשניות" value={at} onChange={(i) => { setAt(i); if (!seen.includes(i)) setSeen([...seen, i]) }} options={step.speeds.map((x, i) => ({ value: i, label: `1/${x.parts}` }))} />}
      note={<><strong className={s.reading}><bdi>1/{parts}</bdi> קוראים: חלק אחד מתוך {parts} של שנייה.</strong>{note}</>} />
  )
}

const isolate = (text: string) => `\u2068${text}\u2069`

export function LightStep({ step }: { step: Of<'light'> }) {
  const { value, index, stop, moved, ring } = useRing(step.start)
  const [scene, setScene] = useState(1)
  const [changed, setChanged] = useState(false)
  const [now, setNow] = useState({ index, scene })
  const [before, setBefore] = useState<{ index: number; scene: number }>()
  if (now.index !== index || now.scene !== scene) { setBefore(now); setNow({ index, scene }) }

  const { light, why } = step.scenes[scene]
  const shutter = shutterFor(index, light)
  const effect = shutter.tooBright ? step.results.tooBright : shutter.power < 3 ? step.results.verySlow : shutter.handheldRisk ? step.results.slow : shutter.power > 8 ? step.results.fast : step.results.fine

  // Why the number has just changed, in the learner's own terms.
  let reason = why
  if (before && before.scene === scene && !shutter.tooBright) {
    const was = shutterFor(before.index, light), steps = Math.abs(index - before.index), closed = index > before.index
    if (!was.tooBright) reason = `${closed ? 'סגרתם' : 'פתחתם'} את הצמצם: נכנס ${steps === 1 ? (closed ? 'חצי מהאור' : 'פי 2 אור') : closed ? `פי ${2 ** steps} פחות אור` : `פי ${2 ** steps} אור`}. לכן המצלמה ${closed ? 'האריכה' : 'קיצרה'} את הזמן פי ${2 ** steps}, ${isolate(was.label)} הפך ל‑${isolate(shutter.label)}.`
  }
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={moved && changed}
      stage={<><CameraDisplay value={value} stop={stop} shutter={shutter.label} warn={shutter.tooBright} mark="shutter" wide /><p className={s.reading}><bdi>{shutter.label}</bdi> פירושו {shutter.spoken}.</p><LightBalance light={light} position={index}>{shutter.tooBright ? 'השורה עברה את הקו: יותר מדי אור.' : reason}</LightBalance></>}
      controls={<>{ring}<Segmented label="כמה אור יש" value={scene} onChange={(i) => { setScene(i); setChanged(true) }} options={step.scenes.map((x, i) => ({ value: i, label: x.label }))} /></>}
      note={effect}>
      <div>
        <h3 className={s.small}>מי קובע מה בהדמיה הזאת</h3>
        <dl className={s.roles}>
          <div><dt>צמצם</dt><dd><bdi>f/{stop}</bdi></dd><dd>אתם, בטבעת</dd></div>
          <div><dt>מהירות תריס</dt><dd><bdi>{shutter.label}</bdi></dd><dd>המצלמה, לפי האור</dd></div>
          <div><dt>ISO, רגישות לאור</dt><dd>100</dd><dd>קבוע כאן, כדי שרק התריס ישתנה. ב‑<bdi>ISO AUTO</bdi> המצלמה יכולה לשנות גם אותו.</dd></div>
        </dl>
      </div>
    </StepFrame>
  )
}

/** After checking: turn the ring and watch the same scene work or fail. */
function SituationDemo({ situation, start }: { situation: Situation; start: number }) {
  const { value, index, stop, ring } = useRing(start)
  const { lens } = useGear()
  const { view, goal } = situation
  const shutter = shutterFor(index, situation.light, situation.iso)
  const depth = view && depthOfField(lens.focalLength, value, view.focus)
  const missed = view && depth && view.targets.filter((t) => t.need && (t.at < depth.near || t.at > depth.far))
  const steady = !shutter.handheldRisk
  const works = missed ? !missed.length : steady
  return (
    <div className={s.demo}>
      <h4>{view ? 'נסו בעצמכם: מבט מהצד' : 'נסו בעצמכם: מה התריס עושה לתמונה'}</h4>
      {view && depth
        ? <SideView view={view} near={depth.near} far={depth.far} label={`אזור החדות ב‑f/${stop}`} />
        : <CameraDisplay value={0} stop={stop} shutter={shutter.label} iso={situation.iso} photo={situation.image} smear={steady ? 0 : Math.min(9, 0.5 * 2 ** (7 - shutter.power) / 2)} wide />}
      {ring}
      <p aria-live="polite" className={cx(s.verdict, works ? s.good : s.bad)}><Icon name={works ? 'check' : 'close'} size={20} /><span>
        <bdi>f/{stop}</bdi>: {works ? goal : missed?.length ? `עדיין לא. מחוץ לאזור החד: ${missed.map((t) => t.label).join(', ')}` : 'התמונה נמרחת'}.
        {view && !steady && <> אבל התריס ייפתח ל‑<bdi>{shutter.label}</bdi> שנייה, ומהיד זה עלול להימרח.</>}
      </span></p>
    </div>
  )
}

/** What was chosen for one picture, and how it went. */
export interface Choice { picked?: number; checked: boolean; misses: number }
/** The first miss explains and offers another try. The answer is told after the second one. */
const isTold = ({ picked, checked, misses }: Choice, { best }: Situation) => checked && (picked === best || misses > 1)

function SituationCard({ situation, shown, choice, onChange }: { situation: Situation; /** All cards stay in the page. Focus joins only the one on screen. */ shown: boolean; choice: Choice; onChange: (next: Choice) => void }) {
  const { lens } = useGear()
  const { picked, checked, misses } = choice
  const option = situation.options.find((o) => o.stop === picked)
  const picks = useRef<HTMLDivElement>(null)
  const right = picked === situation.best
  const told = isTold(choice, situation)
  const best = <bdi>f/{situation.best}</bdi>
  return (
    <div className={s.situation} data-ask>
      <Photo image={situation.image} ratio="3 / 2" sizes="(min-width: 56rem) 40rem, 100vw" />
      <div>
        <h3>{situation.title}</h3>
        <p className={s.seen}>{situation.seen}</p>
        <p className={s.ask}>{situation.question}</p>
        <div ref={picks} className={s.picks} role="radiogroup" aria-label={situation.question} data-checked={checked}>
          {situation.options.map((o) => (
            <label key={o.stop} data-mark={checked ? (told && o.stop === situation.best ? 'best' : o.stop === picked ? 'miss' : undefined) : undefined}>
              <input type="radio" name={situation.title} checked={picked === o.stop} disabled={checked} onChange={() => onChange({ ...choice, picked: o.stop })} /><bdi>f/{o.stop}</bdi>
            </label>
          ))}
        </div>
        {!checked && <CheckAnswer picked={picked} ready={picked !== undefined} onCheck={() => { answered(right, misses); onChange({ picked, checked: true, misses: right ? misses : misses + 1 }) }}>בדקו תשובה</CheckAnswer>}
        <Result show={checked}>
          <div className={s.answer}>
            {right ? <Success cue={shown ? 'right' : undefined}>נכון, {best} הוא נקודת התחלה טובה.</Success> : (
              <Hint cue={shown ? 'wrong' : undefined} facts={{ misses }} onRetry={told ? undefined : () => { flushSync(() => onChange({ checked: false, misses })); bringBack(picks.current) }}>
                <p><b>מה יקרה ב‑<bdi>f/{picked}</bdi>:</b> {option?.result}</p>
                {told && <p><b>כאן עדיף להתחיל מ‑{best}.</b></p>}
              </Hint>
            )}
            {told && <p><b>למה {best}:</b> {situation.why}</p>}
          </div>
        </Result>
      </div>
      {told && (
        <div className={s.after}>
          <SituationDemo situation={situation} start={lens.stops.indexOf(picked!)} />
          <div className={s.demo}><h4>{situation.how.title}</h4><GuidePanel part={situation.how} /><p className={s.adjust}><b>זו רק נקודת התחלה.</b> {situation.adjust}</p></div>
        </div>
      )}
    </div>
  )
}

/**
 * One way to move at a time. During the exercise: between the pictures, and a quiet way to skip it. Once every picture was answered the lesson's own buttons come back,
 * and the pictures wait in a row for another look.
 * `memory` belongs to the lesson, so the answers are still here after a visit to another step.
 */
export function ChooseStep({ step, memory, onSolved, onSkip, onBack }: { step: Of<'choose'>; memory: Choice[]; onSolved: () => void; onSkip: () => void; onBack?: () => void }) {
  const { situations } = step
  const [at, setAt] = useState(0)
  const [choices, setChoices] = useState(() => situations.map((_, i): Choice => memory[i] ?? { checked: false, misses: 0 }))
  const top = useRef<HTMLParagraphElement>(null)
  usePreload(situations[at + 1])
  const go = (i: number) => { setAt(i); top.current?.focus({ preventScroll: true }); window.scrollTo(0, 0) }
  const told = situations.map((x, i) => isTold(choices[i], x))
  const all = told.every(Boolean)
  const change = (i: number, next: Choice) => {
    memory[i] = next
    setChoices(choices.map((c, n) => (n === i ? next : c)))
    if (isTold(next, situations[i]) && told.every((x, n) => x || n === i)) onSolved()
  }
  const last = at === situations.length - 1
  // Pictures that were passed over wait for the end.
  const left = last && told[at] ? told.indexOf(false) : -1
  return (
    <div className={s.wide}>
      <header><h2 tabIndex={-1} data-step-title>{step.title}</h2><p>{step.action}</p></header>
      <p ref={top} tabIndex={-1} className={s.count}>תמונה {at + 1} מתוך {situations.length}</p>
      {/* All stay mounted, so going back keeps the answers. */}
      {situations.map((x, i) => <div key={x.title} hidden={i !== at}><SituationCard situation={x} shown={i === at} choice={choices[i]} onChange={(c) => change(i, c)} /></div>)}
      {all ? (
        <nav className={s.again} aria-label="התמונות שעברנו עליהן">
          <p>אפשר לחזור לכל תמונה ולתשובה שלה:</p>
          <ul>{situations.map((x, i) => <li key={x.title}><button type="button" aria-current={i === at || undefined} aria-label={`תמונה ${i + 1}: ${x.title}`} onClick={() => go(i)}><Photo image={x.image} alt="" ratio="3 / 2" sizes="10rem" /></button></li>)}</ul>
        </nav>
      ) : (
        <Pager label="מעבר בין התמונות" back={at > 0 ? <Button variant="quiet" onClick={() => go(at - 1)}>לתמונה הקודמת</Button> : onBack && <Button variant="quiet" onClick={onBack}>לשלב הקודם</Button>}
          forward={!last ? <Button variant={told[at] ? 'primary' : 'quiet'} onClick={() => go(at + 1)}>לתמונה הבאה</Button> : left >= 0 && <Button onClick={() => go(left)}>לתמונה שעוד לא נבדקה</Button>}
          skip={<Button variant="text" onClick={onSkip}>לדלג בינתיים</Button>} />
      )}
      <p className={s.caption}>{step.caption}</p>
    </div>
  )
}

function GuidePanel({ part }: { part: GuidePart }) {
  const [at, setAt] = useState(0)
  const { lens } = useGear()
  const { image, display, markers, text } = part.views[at]
  return (
    <>
      {part.views.length > 1 && <Segmented label={part.title} hideLabel value={at} onChange={setAt} options={part.views.map((v, i) => ({ value: i, label: v.label! }))} />}
      {display && <CameraDisplay value={display.position} stop={lens.stops[display.position]} shutter={display.shutter} iso={display.iso} warn={display.warn} photo={display.photo} mark={display.mark} />}
      {image && <Marked key={at} markers={markers}><Photo image={image} alt={images[image].alt} ratio="4 / 3" sizes="(min-width: 56rem) 40rem, 100vw" /></Marked>}
      <p className={s.guideText}>{text}</p>
    </>
  )
}

export function GuideStep({ step }: { step: Of<'guide'> }) {
  const [at, setAt] = useState(0)
  return (
    <div className={s.wide}>
      <header><h2 tabIndex={-1} data-step-title>{step.title}</h2><p>{step.action}</p></header>
      <ol className={s.guide}>
        {step.parts.map((part, i) => (
          <li key={part.title} data-open={i === at}>
            <h3><button type="button" aria-expanded={i === at} onClick={() => setAt(i)}><span>{i + 1}</span>{part.title}</button></h3>
            {i === at && <div className={s.panel}><GuidePanel part={part} />{i < step.parts.length - 1 && <Button variant="quiet" onClick={() => setAt(i + 1)}>עשיתי, מה עכשיו?</Button>}</div>}
          </li>
        ))}
      </ol>
      <div className={s.caption}><p>{step.caption}</p>{step.sources.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noreferrer">{x.label}</a>)}</div>
    </div>
  )
}

export function MissionStep({ step }: { step: Of<'mission'> }) {
  const [ticked, setTicked] = useState<number[]>([])
  const mission = missions.find((m) => m.id === step.missionId)!
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} stage={<Photo image={mission.image} ratio="4 / 3" sizes="(min-width: 56rem) 44rem, 100vw" className={s.rounded} />}>
      <h3 className={s.missionTitle}>{mission.title}</h3>
      <ul className={s.checks}>{mission.steps.map((text, i) => (
        <li key={text}><label><input type="checkbox" checked={ticked.includes(i)} onChange={() => setTicked(ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i])} /><i aria-hidden><Icon name="check" size={16} /></i><span>{text}</span></label></li>
      ))}</ul>
      <div><MissionDone mission={mission} /></div>
    </StepFrame>
  )
}

export function QuizStep({ step, last, place, onDone, onBack }: { step: Of<'quiz'>; last: boolean; place: QuizPlace; onDone: () => void; onBack?: () => void }) {
  const quiz = quizzes.find((q) => q.id === step.quizId)!
  return (
    <div className={s.quiz}>
      <h2 tabIndex={-1} data-step-title>{step.title}</h2>
      <QuizView quiz={quiz} place={place} onBack={onBack} exit={<Button onClick={onDone}>{last ? 'סיום השיעור' : 'לסיכום השיעור'}</Button>}
        onFinish={(correct) => actions.addQuizResult({ quizId: quiz.id, correct, total: quiz.questions!.length, at: Date.now() })} />
    </div>
  )
}
