import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Question } from '../content/types'
import { Button } from './Button'
import { cx } from './cx'
import { DepthScene } from './DepthScene'
import { Icon } from './Icon'
import { Iris } from './Iris'
import { Meter } from './Meter'
import { QuestionVisual } from './lesson/QuestionVisual'
import s from './QuizView.module.css'

/** One question per step. Answers and explanations appear only at the end. */
export function QuizView({ questions, onFinish, exit }: { questions: Question[]; onFinish: (correct: number) => void; exit?: ReactNode }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<(number | undefined)[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  const finished = step === questions.length
  const correct = questions.filter((q, i) => answers[i] === q.answer).length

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
        <div className={s.score}>
          <Iris ratio={correct / questions.length} label={`${correct} מתוך ${questions.length} תשובות נכונות`} size={148} />
          <div>
            <h2 ref={heading} tabIndex={-1}>{correct} מתוך {questions.length} נכונות</h2>
            <p>{correct === questions.length ? 'כל התשובות נכונות. כדאי לעבור שוב על ההסברים כאן למטה.' : 'ההסברים כאן למטה. אפשר לנסות שוב בכל זמן.'}</p>
          </div>
        </div>
        <ol className={s.review}>
          {questions.map((q, i) => {
            const ok = answers[i] === q.answer
            return (
              <li key={q.id}>
                <h3><span className="sr-only">שאלה {i + 1}: </span>{q.prompt}</h3>
                {q.visual && <div className={s.visualBox}><QuestionVisual visual={q.visual} /></div>}
                {q.scenes && (
                  <div className={cx(s.pair, s.reviewPair)}>
                    {q.scenes.map((value, n) => (
                      <figure key={n} data-mark={n === q.answer ? 'ok' : n === answers[i] ? 'miss' : undefined}>
                        <DepthScene value={value} alt={value < 3 ? 'הרקע מטושטש' : 'הרקע חד'} className={s.scene} /><figcaption>{q.options[n]}</figcaption>
                      </figure>
                    ))}
                  </div>
                )}
                <p className={cx(s.answer, ok ? s.ok : s.miss)}><Icon name={ok ? 'check' : 'close'} size={20} /><span>{ok ? 'נכון. ' : 'לא נכון. '}בחרתם: <bdi>{q.options[answers[i]!]}</bdi></span></p>
                <p className={cx(s.answer, s.ok)}><Icon name="check" size={20} /><span>התשובה הנכונה: <bdi>{q.options[q.answer]}</bdi></span></p>
                <p className={s.why}>{q.explanation}</p>
                {q.tip && <p className={s.tip}><b>לנסות במצלמה:</b> {q.tip}</p>}
              </li>
            )
          })}
        </ol>
        <div className={s.actions}>
          {exit ?? <Button to="/practice/quizzes">חזרה למבחנים</Button>}
          <Button variant="quiet" icon="reset" onClick={() => { setAnswers([]); setStep(0) }}>לנסות שוב</Button>
        </div>
      </div>
    )
  }

  const q = questions[step]
  return (
    <div>
      <p className={s.count}>שאלה {step + 1} מתוך {questions.length}</p>
      <Meter done={step} total={questions.length} label="התקדמות במבחן" />
      <div key={q.id} className={s.question}>
        <h2 ref={heading} tabIndex={-1} id="question">{q.prompt}</h2>
        {q.visual && <div className={s.visualBox}><QuestionVisual visual={q.visual} /></div>}
        <div role="radiogroup" aria-labelledby="question" className={cx(s.options, q.scenes && s.pair)}>
          {q.options.map((option, i) => (
            <label key={option} className={q.scenes && s.visual}>
              <input type="radio" name={q.id} checked={answers[step] === i}
                onChange={() => setAnswers((all) => { const copy = [...all]; copy[step] = i; return copy })} />
              {q.scenes && <DepthScene value={q.scenes[i]} alt={q.scenes[i] < 3 ? 'הרקע מטושטש' : 'הרקע חד'} className={s.scene} />}
              <i aria-hidden /><bdi>{option}</bdi>
            </label>
          ))}
        </div>
      </div>
      <div className={s.actions}>
        <Button onClick={next} disabled={answers[step] === undefined}>{step === questions.length - 1 ? 'לתוצאות' : 'לשאלה הבאה'}</Button>
        {step > 0 && <Button variant="quiet" onClick={() => setStep(step - 1)}>לשאלה הקודמת</Button>}
      </div>
    </div>
  )
}
