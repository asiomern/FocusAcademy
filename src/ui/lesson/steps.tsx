import { useState } from 'react'
import { missions, quizzes } from '../../content/practice'
import type { GuidePart, RingNote, Situation, Step } from '../../content/types'
import { useGear } from '../../lib/course'
import { depthOfField, shutterFor } from '../../lib/optics'
import { actions } from '../../lib/store'
import { ApertureRing } from '../ApertureRing'
import { Button } from '../Button'
import { CompareFrame } from '../Compare'
import { Segmented } from '../Controls'
import { cx } from '../cx'
import { DepthScene } from '../DepthScene'
import { Icon } from '../Icon'
import { MissionDone } from '../MissionDone'
import { Photo } from '../Photo'
import { QuizView } from '../QuizView'
import { ApertureBlades } from './ApertureBlades'
import { CameraDisplay } from './CameraDisplay'
import { DepthDiagram } from './DepthDiagram'
import { StepFrame } from './StepFrame'
import s from './steps.module.css'

type Of<T extends Step['type']> = Extract<Step, { type: T }>

const noteAt = (notes: RingNote[], at: number) => notes.findLast((n) => n.from <= at)?.text

/** Ring position plus whether the learner has touched it yet. */
function useRing(start: number) {
  const { lens } = useGear()
  const [value, setValue] = useState(start)
  const [moved, setMoved] = useState(false)
  const index = Math.round(value)
  const ring = <ApertureRing stops={lens.stops} value={value} onChange={(next) => { setValue(next); if (Math.round(next) !== start) setMoved(true) }} />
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
  const { value, index, stop, ring } = useRing(step.start)
  const [reached, setReached] = useState<number[]>([])
  const now = step.goals.flatMap((g, i) => (index >= (g.min ?? 0) && index <= (g.max ?? 99) && !reached.includes(i) ? [i] : []))
  if (now.length) setReached([...reached, ...now])
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={reached.length === step.goals.length}
      stage={<DepthScene value={value} className={s.scene} />} controls={ring}
      note={<><strong className={s.stop} dir="ltr">f/{stop}</strong>{noteAt(step.notes, index)}</>}>
      <ul className={s.goals}>{step.goals.map((g, i) => {
        const done = reached.includes(i)
        return <li key={g.text} data-done={done}><i>{done && <Icon name="check" size={16} />}</i>{g.text}{done && <span className="sr-only">, הושלם</span>}</li>
      })}</ul>
    </StepFrame>
  )
}

export function MechanismStep({ step }: { step: Of<'mechanism'> }) {
  const { value, index, stop, moved, ring } = useRing(step.start)
  const { lens } = useGear()
  const width = lens.focalLength / stop
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={moved}
      stage={<ApertureBlades value={value} />} controls={ring} note={noteAt(step.notes, index)}>
      <Readout items={[{ label: 'צמצם', value: `f/${stop}` }, { label: 'קוטר הפתח', value: `כ‑${Math.round(width)} מ"מ` }, { label: 'אור', value: index ? `1/${2 ** index}` : 'הכול' }]} />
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

export function LightStep({ step }: { step: Of<'light'> }) {
  const { value, index, stop, moved, ring } = useRing(step.start)
  const [scene, setScene] = useState(0)
  const [changed, setChanged] = useState(false)
  const shutter = shutterFor(index, step.scenes[scene].light)
  return (
    <StepFrame title={step.title} action={step.action} caption={step.caption} principle={step.principle} revealed={moved && changed}
      stage={<CameraDisplay value={value} stop={stop} shutter={shutter.label} warn={shutter.tooBright} />}
      controls={<>{ring}<Segmented label="כמה אור יש" value={scene} onChange={(i) => { setScene(i); setChanged(true) }} options={step.scenes.map((x, i) => ({ value: i, label: x.label }))} /></>}
      note={shutter.tooBright ? step.results.tooBright : shutter.handheldRisk ? step.results.slow : step.results.fine}>
      <Readout items={[{ label: 'בחרתם', value: `f/${stop}` }, { label: 'המצלמה בחרה', value: `${shutter.label.replace('"', '')} שנ׳` }]} />
    </StepFrame>
  )
}

function SituationCard({ situation }: { situation: Situation }) {
  const [picked, setPicked] = useState<number>()
  const option = picked === undefined ? undefined : situation.options[picked]
  return (
    <li className={s.situation}>
      <Photo image={situation.image} ratio="3 / 2" sizes="(min-width: 56rem) 34rem, 100vw" />
      <h3>{situation.title}</h3>
      <p>{situation.question}</p>
      <div className={s.picks} role="group" aria-label={`צמצם עבור ${situation.title}`}>
        {situation.options.map((o, i) => <button key={o.stop} type="button" dir="ltr" aria-pressed={picked === i} data-best={o.best} onClick={() => setPicked(i)}>{o.stop}</button>)}
      </div>
      <div aria-live="polite" className={s.result}>
        {option && <><p className={cx(option.best && s.good)}>{option.best && <Icon name="check" size={20} />}<span>{option.result}</span></p>{option.best && <p className={s.lesson}>{situation.lesson}</p>}</>}
      </div>
    </li>
  )
}

export const ChooseStep = ({ step }: { step: Of<'choose'> }) => (
  <div className={s.wide}>
    <header><h2 tabIndex={-1} data-step-title>{step.title}</h2><p>{step.action}</p></header>
    <ul className={s.situations}>{step.situations.map((x) => <SituationCard key={x.title} situation={x} />)}</ul>
    <p className={s.caption}>{step.caption}</p>
  </div>
)

function GuidePanel({ part }: { part: GuidePart }) {
  const [at, setAt] = useState(0)
  const view = part.views[at]
  return (
    <>
      {part.views.length > 1 && <Segmented label={part.title} hideLabel value={at} onChange={setAt} options={part.views.map((v, i) => ({ value: i, label: v.label! }))} />}
      <div className={s.guidePhoto}>
        {view.image === 'display' ? <CameraDisplay value={0} stop={1.4} shutter="1/8000" warn /> : <Photo image={view.image} ratio="4 / 3" sizes="(min-width: 56rem) 40rem, 100vw" />}
        {view.marker && <i key={at} className={s.marker} style={{ left: `${view.marker.x}%`, top: `${view.marker.y}%`, width: `${view.marker.size}%` }} aria-hidden />}
      </div>
      <p className={s.guideText}>{view.text}</p>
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

export function QuizStep({ step, onDone }: { step: Of<'quiz'>; onDone: () => void }) {
  const quiz = quizzes.find((q) => q.id === step.quizId)!
  const questions = quiz.questions!
  return (
    <div className={s.quiz}>
      <h2 tabIndex={-1} data-step-title>{step.title}</h2>
      <QuizView questions={questions} exit={<Button icon="check" onClick={onDone}>סיום השיעור</Button>}
        onFinish={(correct) => actions.addQuizResult({ quizId: quiz.id, correct, total: questions.length, at: Date.now() })} />
    </div>
  )
}
