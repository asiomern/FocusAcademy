import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { Step } from '../../content/types'
import { chapterPath, nextInChapter, type LessonRef } from '../../lib/course'
import { personal, useName } from '../../lib/guide'
import { usePreload } from '../../lib/preload'
import { actions, useStore } from '../../lib/store'
import { Button } from '../Button'
import { BackLink, Screen } from '../Layout'
import { FilmStrip } from '../FilmStrip'
import { Pager } from '../Pager'
import { LessonOpening } from './LessonOpening'
import { ChooseStep, DepthStep, ExploreStep, GuideStep, IntroStep, LightStep, MechanismStep, MissionStep, QuizStep, ShutterStep } from './steps'
import { CapStep, CheckStep, ExposeStep, FixStep, HoldStep, JourneyStep, MatchStep, OrderStep, RememberStep } from './micro'
import s from './LessonPlayer.module.css'

function StepView({ step, onDone, onSolved }: { step: Step; onDone: () => void; onSolved: () => void }) {
  switch (step.type) {
    case 'intro': return <IntroStep step={step} />
    case 'explore': return <ExploreStep step={step} />
    case 'mechanism': return <MechanismStep step={step} />
    case 'depth': return <DepthStep step={step} />
    case 'shutter': return <ShutterStep step={step} />
    case 'light': return <LightStep step={step} />
    case 'choose': return <ChooseStep step={step} />
    case 'guide': return <GuideStep step={step} />
    case 'mission': return <MissionStep step={step} />
    case 'quiz': return <QuizStep step={step} onDone={onDone} />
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

/** One idea per screen. The step is part of the address, so the phone's back button goes one step back. */
export function LessonPlayer({ lessonRef, steps: written }: { lessonRef: LessonRef; steps: Step[] }) {
  const { chapter, lesson, key } = lessonRef
  const name = useName()
  const steps = useMemo(() => personal(written, name), [written, name])
  const [params, setParams] = useSearchParams()
  const saved = useStore().lessonSteps[key] ?? 0
  const navigate = useNavigate()
  const asked = params.get('step')
  const wanted = asked === null ? saved : Number(asked) - 1
  const at = Number.isInteger(wanted) ? Math.min(steps.length - 1, Math.max(0, wanted)) : 0
  const body = useRef<HTMLDivElement>(null)
  const shown = useRef(at)
  const [solved, setSolved] = useState<number[]>([])
  const waiting = ACTIVE.has(steps[at].type) && !solved.includes(at)
  const following = nextInChapter(lessonRef)
  // The plain address of a lesson that was not begun shows its opening. Coming back in the middle goes straight to the step.
  const opening = asked === null && saved === 0 ? lesson.opening : undefined
  usePreload(opening ? undefined : steps[at + 1])

  useEffect(() => {
    if (opening) return
    actions.reachStep(key, at)
    if (shown.current === at) return
    shown.current = at
    body.current?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [key, at, opening])
  // Keep the address in line with the step that was resumed.
  useEffect(() => { if (asked === null && !opening) setParams({ step: String(at + 1) }, { replace: true }) }, [asked, at, opening, setParams])

  const go = (index: number) => setParams({ step: String(index + 1) })
  const finish = () => { actions.completeLesson(key); void navigate(lesson.kind === 'micro' && following ? following.path : chapterPath(chapter.id), { viewTransition: true }) }

  if (opening) return <LessonOpening lessonRef={lessonRef} opening={opening} first={steps[0]} onStart={() => go(0)} />

  const last = at === steps.length - 1
  return (
    <Screen title={lesson.title}>
      <header className={s.top}>
        <div className={s.line}><BackLink to={chapterPath(chapter.id)} label={chapter.title} /><span>{at + 1} מתוך {steps.length}</span></div>
        <h1 className={at ? 'sr-only' : s.title}>{lesson.title}</h1>
        <FilmStrip at={at} total={steps.length} label="התקדמות בשיעור" />
      </header>
      <div ref={body} key={at}><StepView step={steps[at]} onDone={finish} onSolved={() => setSolved((all) => (all.includes(at) ? all : [...all, at]))} /></div>
      <Pager label="מעבר בין שלבי השיעור"
        back={at > 0 ? <Button variant="quiet" onClick={() => go(at - 1)}>לשלב הקודם</Button> : lesson.opening && <Button variant="quiet" onClick={() => setParams({})}>לפתיחה</Button>}
        forward={!last ? <Button disabled={waiting} onClick={() => go(at + 1)}>{at || lesson.kind === 'micro' ? 'ממשיכים' : 'מתחילים'}</Button>
          : steps[at].type === 'remember' && <Button onClick={finish}>{following ? <>לשיעור הבא<span className="sr-only">: {following.lesson.title}</span></> : 'סיום השיעור'}</Button>}
        skip={waiting && !last && <Button variant="text" onClick={() => go(at + 1)}>לדלג בינתיים</Button>} />
    </Screen>
  )
}
