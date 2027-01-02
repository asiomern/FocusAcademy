import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { Step } from '../../content/types'
import { chapterPath, type LessonRef } from '../../lib/course'
import { personal, useName } from '../../lib/guide'
import { usePreload } from '../../lib/preload'
import { actions, useStore } from '../../lib/store'
import { Focus } from '../../mascot/Focus'
import { leaveLesson, useExpect } from '../../mascot/director'
import { Button } from '../Button'
import { cx } from '../cx'
import { Icon } from '../Icon'
import { Screen } from '../Layout'
import { FilmStrip } from '../FilmStrip'
import { Pager } from '../Pager'
import type { QuizPlace } from '../QuizView'
import { LessonEnd } from './LessonEnd'
import { LessonOpening } from './LessonOpening'
import { ChooseStep, DepthStep, ExploreStep, GuideStep, IntroStep, LightStep, MechanismStep, MissionStep, QuizStep, ShutterStep, type Choice } from './steps'
import { CapStep, CheckStep, ExposeStep, FixStep, HoldStep, JourneyStep, MatchStep, OrderStep, RememberStep } from './micro'
import s from './LessonPlayer.module.css'

interface Ways { last: boolean; onDone: () => void; onSolved: () => void; onSkip: () => void; onBack?: () => void; choices: Choice[]; place: QuizPlace }
function StepView({ step, last, onDone, onSolved, onSkip, onBack, choices, place }: { step: Step } & Ways) {
  switch (step.type) {
    case 'intro': return <IntroStep step={step} />
    case 'explore': return <ExploreStep step={step} />
    case 'mechanism': return <MechanismStep step={step} />
    case 'depth': return <DepthStep step={step} />
    case 'shutter': return <ShutterStep step={step} />
    case 'light': return <LightStep step={step} />
    case 'choose': return <ChooseStep step={step} memory={choices} onSolved={onSolved} onSkip={onSkip} onBack={onBack} />
    case 'guide': return <GuideStep step={step} />
    case 'mission': return <MissionStep step={step} />
    case 'quiz': return <QuizStep step={step} last={last} place={place} onDone={onDone} onBack={onBack} />
    case 'cap': return <CapStep step={step} onSolved={onSolved} />
    case 'journey': return <JourneyStep step={step} onSolved={onSolved} />
    case 'expose': return <ExposeStep step={step} onSolved={onSolved} />
    case 'hold': return <HoldStep step={step} onSolved={onSolved} />
    case 'fix': return <FixStep step={step} onSolved={onSolved} />
    case 'check': return <CheckStep step={step} onSolved={onSolved} />
    case 'match': return <MatchStep step={step} onSolved={onSolved} />
    case 'order': return <OrderStep step={step} onSolved={onSolved} />
    case 'remember': return <RememberStep step={step} />
  }
}

/** Steps that ask the learner to do something. Until it is done, moving on is offered quietly as a skip, never blocked. */
const ACTIVE = new Set<Step['type']>(['cap', 'journey', 'expose', 'hold', 'fix', 'check', 'match', 'order'])

/** Questions. Everything else that can be touched is there to play with. */
const CHECKS = new Set<Step['type']>(['order', 'fix', 'check', 'match', 'choose', 'quiz'])
const PLAY = new Set<Step['type']>(['intro', 'cap', 'journey', 'expose', 'hold', 'explore', 'mechanism', 'depth', 'shutter', 'light'])
/** Steps with screens of their own inside: only one pair of buttons is shown at a time. A quiz keeps its own to the end, the pictures give way once they were all answered. */
const INSIDE = new Set<Step['type']>(['quiz', 'choose'])
const CAMERA = new Set<Step['type']>(['guide', 'mission'])
const kinds = { check: { icon: 'quiz', text: 'בודקים מה הבנו' }, play: { icon: 'settings', text: 'מתנסים בחופשיות' }, camera: { icon: 'camera', text: 'עכשיו עם המצלמה' }, recap: { icon: 'aperture', text: 'מה לוקחים מכאן' } } as const
/** Steps written in a narrow column. Focus stands at its edge and not at the edge of the page. */
const NARROW = new Set<Step['type']>(['order', 'check', 'match', 'remember'])

/** One idea per screen. The step is part of the address, so the phone's back button goes one step back. */
export function LessonPlayer({ lessonRef, steps: written }: { lessonRef: LessonRef; steps: Step[] }) {
  const { chapter, lesson, key } = lessonRef
  const name = useName()
  const steps = useMemo(() => personal(written, name), [written, name])
  const [params, setParams] = useSearchParams()
  const { lessonSteps, completedLessons } = useStore()
  const saved = lessonSteps[key] ?? 0
  const asked = params.get('step')
  // The closing screen exists only after the lesson was finished.
  const ended = asked === 'end' && completedLessons.includes(key)
  const wanted = asked === null ? saved : Number(asked) - 1
  const at = ended ? steps.length : Number.isInteger(wanted) ? Math.min(steps.length - 1, Math.max(0, wanted)) : 0
  const body = useRef<HTMLDivElement>(null)
  const shown = useRef(at)
  const [solved, setSolved] = useState<number[]>([])
  const choices = useRef<Record<number, Choice[]>>({})
  const places = useRef<Record<number, QuizPlace>>({})
  const inside = !ended && INSIDE.has(steps[at].type) && !(steps[at].type === 'choose' && solved.includes(at))
  const waiting = !ended && ACTIVE.has(steps[at].type) && !solved.includes(at)
  // The plain address of a lesson that was not begun shows its opening. Coming back in the middle goes straight to the step.
  const opening = asked === null && saved === 0 ? lesson.opening : undefined
  usePreload(opening ? undefined : steps[at + 1])

  useEffect(() => {
    if (opening) return
    if (!ended) actions.reachStep(key, at)
    if (shown.current === at) return
    shown.current = at
    body.current?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [key, at, opening, ended])
  // Keep the address in line with the step that was resumed.
  useEffect(() => { if (asked === null && !opening) setParams({ step: String(at + 1) }, { replace: true }) }, [asked, at, opening, setParams])

  const go = (index: number) => setParams({ step: String(index + 1) })
  const finish = () => { actions.completeLesson(key); setParams({ step: 'end' }) }

  const step = ended ? undefined : steps[at]
  const last = at === steps.length - 1
  const kind = step && (CHECKS.has(step.type) ? 'check' : PLAY.has(step.type) ? 'play' : CAMERA.has(step.type) ? 'camera' : step.type === 'remember' ? 'recap' : undefined)
  // A quiz keeps him away until the results.
  const guided = Boolean(kind) && step?.type !== 'quiz'
  useExpect(...(opening || !step ? [] : last ? (['lesson-done'] as const) : step.type === 'quiz' ? [] : kind === 'check' ? (['right', 'wrong'] as const) : kind === 'play' ? (['goals'] as const) : []))

  if (opening) return <LessonOpening lessonRef={lessonRef} opening={opening} first={steps[0]} onStart={() => go(0)} />

  return (
    <Screen title={lesson.title}>
      {/* Outside the part that changes with every step, so the strip is never built again during a lesson. */}
      <div className={s.top}>
        <Link className={s.exit} to={chapterPath(chapter.id)} viewTransition onClick={() => leaveLesson(ended)}><Icon name="close" size={20} />יציאה<span className="sr-only"> מהשיעור, אל הפרק {chapter.title}</span></Link>
        <h1 className={s.title}>{lesson.title}</h1>
        <FilmStrip at={at} total={steps.length} label="התקדמות בשיעור" />
        <span className={s.count} aria-hidden>{Math.min(at + 1, steps.length)} מתוך {steps.length}</span>
      </div>
      <div ref={body} key={at} className={s.body} data-guided={guided}>
        {guided && <Focus place="step" cue={step!.type === 'mission' ? 'shoot' : kind === 'recap' ? 'recap' : undefined} calm={kind === 'check'} className={cx(s.focus, NARROW.has(step!.type) && s.narrow)} />}
        {kind && <p className={s.kind} data-kind={kind}><Icon name={kinds[kind].icon} size={18} />{kinds[kind].text}</p>}
        {step ? <StepView step={step} last={last} onDone={last ? finish : () => go(at + 1)} onSolved={() => setSolved((all) => (all.includes(at) ? all : [...all, at]))} onSkip={() => go(at + 1)} onBack={at > 0 ? () => go(at - 1) : undefined} choices={choices.current[at] ??= []} place={places.current[at] ??= { step: 0, answers: [] }} /> : <LessonEnd lessonRef={lessonRef} />}
      </div>
      {step && !inside && (
        <Pager label="מעבר בין שלבי השיעור"
          back={at > 0 && <Button variant="quiet" onClick={() => go(at - 1)}>לשלב הקודם</Button>}
          forward={!last ? <Button disabled={waiting} onClick={() => go(at + 1)}>{at || lesson.kind === 'micro' ? 'ממשיכים' : 'מתחילים'}</Button>
            : step.type === 'remember' && <Button onClick={finish}>סיום השיעור</Button>}
          skip={waiting && !last && <Button variant="text" onClick={() => go(at + 1)}>לדלג בינתיים</Button>} />
      )}
    </Screen>
  )
}
