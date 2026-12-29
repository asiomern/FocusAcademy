import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { Step } from '../../content/types'
import { chapterPath, type LessonRef } from '../../lib/course'
import { actions, useStore } from '../../lib/store'
import { Button } from '../Button'
import { BackLink, Screen } from '../Layout'
import { Meter } from '../Meter'
import { ChooseStep, DepthStep, ExploreStep, GuideStep, IntroStep, LightStep, MechanismStep, MissionStep, QuizStep, ShutterStep } from './steps'
import s from './LessonPlayer.module.css'

function StepView({ step, onDone }: { step: Step; onDone: () => void }) {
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
  }
}

/** One idea per screen. The step is part of the address, so the phone's back button goes one step back. */
export function LessonPlayer({ lessonRef, steps }: { lessonRef: LessonRef; steps: Step[] }) {
  const { chapter, lesson, key } = lessonRef
  const [params, setParams] = useSearchParams()
  const saved = useStore().lessonSteps[key] ?? 0
  const navigate = useNavigate()
  const asked = params.get('step')
  const wanted = asked === null ? saved : Number(asked) - 1
  const at = Number.isInteger(wanted) ? Math.min(steps.length - 1, Math.max(0, wanted)) : 0
  const body = useRef<HTMLDivElement>(null)
  const shown = useRef(at)

  useEffect(() => {
    actions.reachStep(key, at)
    if (shown.current === at) return
    shown.current = at
    body.current?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [key, at])
  // Keep the address in line with the step that was resumed.
  useEffect(() => { if (asked === null) setParams({ step: String(at + 1) }, { replace: true }) }, [asked, at, setParams])

  const go = (index: number) => setParams({ step: String(index + 1) })
  const finish = () => { actions.completeLesson(key); void navigate(chapterPath(chapter.id), { viewTransition: true }) }

  return (
    <Screen title={lesson.title}>
      <header className={s.top}>
        <div className={s.line}><BackLink to={chapterPath(chapter.id)} label={chapter.title} /><span>{at + 1} מתוך {steps.length}</span></div>
        <h1 className={at ? 'sr-only' : s.title}>{lesson.title}</h1>
        <Meter done={at + 1} total={steps.length} label="התקדמות בשיעור" />
      </header>
      <div ref={body} key={at}><StepView step={steps[at]} onDone={finish} /></div>
      <nav className={s.pager} aria-label="מעבר בין שלבי השיעור">
        {at < steps.length - 1 && <Button onClick={() => go(at + 1)}>{at ? 'ממשיכים' : 'מתחילים'}</Button>}
        {at > 0 && <Button variant="quiet" onClick={() => go(at - 1)}>לשלב הקודם</Button>}
      </nav>
    </Screen>
  )
}
