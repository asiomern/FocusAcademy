import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Quiz } from '../content/types'
import { findLesson } from '../lib/course'
import { Focus } from '../mascot/Focus'
import { useExpect } from '../mascot/director'
import { Button } from './Button'
import { useReveal } from './CheckAnswer'
import { cx } from './cx'
import { Icon } from './Icon'
import { Iris } from './Iris'
import { Pager } from './Pager'
import { Meter } from './Meter'
import { QuestionVisual } from './lesson/QuestionVisual'
import { Options } from './Options'
import s from './QuizView.module.css'

/** Where the learner is in a quiz. Kept by the lesson, so a look at the step before loses nothing. */
export interface QuizPlace { step: number; answers: (number | undefined)[] }

/** One question per step. Answers and explanations appear only at the end. */
export function QuizView({ quiz, onFinish, exit, onBack, place }: { quiz: Quiz; onFinish: (correct: number) => void; exit?: ReactNode; /** To the step before, in a lesson. It takes the place of "the question before" in the first question, so there is still one pair of buttons. */ onBack?: () => void; place?: QuizPlace }) {
  const questions = quiz.questions!
  const [step, setStep] = useState(place?.step ?? 0)
  const [answers, setAnswers] = useState<(number | undefined)[]>(place?.answers ?? [])
  useEffect(() => { if (place) Object.assign(place, { step, answers }) }, [place, step, answers])
  const heading = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  const finished = step === questions.length
  const correct = questions.filter((q, i) => answers[i] === q.answer).length

  const passed = quiz.gate ? correct >= quiz.gate.pass : correct / questions.length >= 0.7
  useExpect(...(step >= questions.length - 2 ? (['quiz', 'score'] as const) : []))

  const forward = useReveal(answers, answers[step] !== undefined)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [step])

  const next = () => {
    if (step === questions.length - 1) onFinish(correct)
    setStep(step + 1)
  }

  if (finished) {
    return (
      <div>
        <div className={s.top}><div className={s.score}>
          <Iris ratio={correct / questions.length} label={`${correct} מתוך ${questions.length} תשובות נכונות`} size={148} />
          <div>
            <h2 ref={heading} tabIndex={-1}>{correct} מתוך {questions.length} נכונות</h2>
            <p className={s.gate}>{quiz.gate ? (correct >= quiz.gate.pass ? quiz.gate.ready : quiz.gate.notYet) : correct === questions.length ? 'כל התשובות נכונות. כדאי לעבור שוב על ההסברים כאן למטה.' : 'ההסברים כאן למטה. אפשר לנסות שוב בכל זמן.'}</p>
          </div>
          <Focus place="score" cue="quiz" facts={{ score: correct / questions.length, passed }} className={s.focus} />
        </div></div>
        <ol className={s.review}>
          {questions.map((q, i) => {
            const ok = answers[i] === q.answer
            const lesson = q.lesson ? findLesson(...(q.lesson.split('/') as [string, string])) : undefined
            return (
              <li key={q.id}>
                <h3><span className="sr-only">שאלה {i + 1}: </span>{q.prompt}</h3>
                {q.visual && <div className={s.visualBox}><QuestionVisual visual={q.visual} /></div>}
                {q.pictures && (
                  <div className={s.reviewPair}>
                    {q.pictures.map((picture, n) => (
                      <figure key={n} data-mark={n === q.answer ? 'ok' : n === answers[i] ? 'miss' : undefined}>
                        <QuestionVisual visual={picture} /><figcaption>{q.options[n]}</figcaption>
                      </figure>
                    ))}
                  </div>
                )}
                <p className={cx(s.answer, ok ? s.ok : s.miss)}><Icon name={ok ? 'check' : 'close'} size={20} /><span>{ok ? 'נכון. ' : 'לא הפעם. '}הבחירה שלך: <bdi>{q.options[answers[i]!]}</bdi></span></p>
                <p className={cx(s.answer, s.ok)}><Icon name="check" size={20} /><span>התשובה הנכונה: <bdi>{q.options[q.answer]}</bdi></span></p>
                <p className={s.why}>{q.explanation}</p>
                {!ok && lesson && <Link className={s.again} to={lesson.path}>לחזור לשיעור: {lesson.lesson.title}</Link>}
                {q.tip && <p className={s.tip}><b>לנסות במצלמה:</b> {q.tip}</p>}
              </li>
            )
          })}
        </ol>
        <Pager label="סיום המבחן" plain forward={exit ?? <Button to="/practice/quizzes">חזרה למבחנים</Button>}
          back={<Button variant="quiet" icon="reset" onClick={() => { setAnswers([]); setStep(0) }}>לנסות שוב</Button>} skip={onBack && <Button variant="text" onClick={onBack}>לשלב הקודם</Button>} />
      </div>
    )
  }

  const q = questions[step]
  return (
    <div data-ask>
      <p className={s.count}>שאלה {step + 1} מתוך {questions.length}</p>
      <Meter done={step} total={questions.length} label="התקדמות במבחן" />
      <div key={q.id} className={s.question}>
        <h2 ref={heading} tabIndex={-1} id="question">{q.prompt}</h2>
        {q.visual && <div className={s.visualBox}><QuestionVisual visual={q.visual} /></div>}
        <Options name={q.id} labelledBy="question" options={q.options} pictures={q.pictures} value={answers[step]}
          onChange={(i) => setAnswers((all) => { const copy = [...all]; copy[step] = i; return copy })} />
      </div>
      <div ref={forward}><Pager label="מעבר בין השאלות" plain forward={<Button onClick={next} disabled={answers[step] === undefined}>{step === questions.length - 1 ? 'לתוצאות' : 'לשאלה הבאה'}</Button>}
        back={step > 0 ? <Button variant="quiet" onClick={() => setStep(step - 1)}>לשאלה הקודמת</Button> : onBack && <Button variant="quiet" onClick={onBack}>לשלב הקודם</Button>} /></div>
    </div>
  )
}
