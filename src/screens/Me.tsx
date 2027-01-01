import { useRef } from 'react'
import { useNavigate } from 'react-router'
import { levels } from '../content/course'
import { quizzes } from '../content/practice'
import { levelNumber, levelProgress, useCourseProgress, useGear } from '../lib/course'
import { finished, readiness } from '../lib/guide'
import { actions } from '../lib/store'
import { Button } from '../ui/Button'
import { Field, Segmented, Switch } from '../ui/Controls'
import { Iris } from '../ui/Iris'
import { PageTitle, Screen, Section } from '../ui/Layout'
import { Meter } from '../ui/Meter'
import { Row, Rows } from '../ui/Row'
import { TakeBack } from '../ui/TakeBack'
import s from './Me.module.css'

const date = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long' })

export function Me() {
  const { done, all, level, state } = useCourseProgress()
  const here = levelProgress(level, state)
  const { camera, lens } = useGear()
  const navigate = useNavigate()
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <Screen title="האזור שלי">
      <PageTitle title="האזור שלי" />
      <TakeBack />
      <div className={s.columns}>
        <div>
          <div className={s.progress}>
            <Iris ratio={here.done / here.total} label={`${level.title}: הושלמו ${here.done} מתוך ${here.total} שיעורים`} size={168} />
            <p><strong>{done ? finished(done) : 'הדרך מתחילה כאן'}</strong>הצמצם מראה את רמה {levelNumber(level)}: {here.done} מתוך {here.total}</p>
          </div>
          <ul className={s.chapters}>
            {levels.map((l) => {
              const { done, ready, total } = levelProgress(l, state)
              return <li key={l.id}><span>{levelNumber(l)}. {l.title}<small>{readiness({ ready, total })}</small></span><span>{done}/{total}</span><Meter done={done} ready={ready} total={total} label={l.title} /></li>
            })}
          </ul>
          <p className={s.legend}><i />הושלם<i />מוכן ללמידה<i />בהכנה</p>
          {all.extraDone.length > 0 && <p className={s.beside}>הושלמו גם, מעבר ל‑{all.total} שיעורי הקורס: {all.extraDone.map((r) => `„${r.lesson.title}”`).join(', ')}.</p>}
          <Section title="תוצאות מבחנים">
            {state.quizResults.length === 0
              ? <div className={s.empty}><p>התוצאות יופיעו כאן אחרי המבחן הראשון.</p><Button variant="quiet" to="/practice/quiz/sample">למבחן לדוגמה</Button></div>
              : <Rows>{state.quizResults.slice(0, 5).map((r) => <Row key={r.at} icon="quiz" title={quizzes.find((q) => q.id === r.quizId)?.title ?? 'מבחן'} detail={`${r.correct} מתוך ${r.total} נכונות, ${date.format(r.at)}`} />)}</Rows>}
          </Section>
        </div>
        <div>
          <Section title="איך לקרוא לך?">
            <Field label="השם שלי" detail="נשמר רק במכשיר הזה. אפשר גם להשאיר ריק." value={state.name} onChange={actions.setName} maxLength={20} />
            <div className={s.again}><Button variant="quiet" onClick={() => { actions.setMet(false); void navigate('/') }}>לראות שוב את ההיכרות</Button></div>
          </Section>
          <Section title="הציוד שלי">
            <Rows>
              <Row icon="camera" title={`${camera.brand} ${camera.name}`} detail="מצלמה" to="/camera" />
              <Row icon="aperture" title={`${lens.brand} ${lens.name}`} detail="עדשה" to="/camera" />
              <Row title="החלפת ציוד" detail="מצלמות ועדשות נוספות יתווספו בהמשך" soon />
            </Rows>
          </Section>
          <Section title="הגדרות">
            <Segmented label="גודל הטקסט" value={state.settings.textScale} onChange={(textScale) => actions.setSettings({ textScale })}
              options={[{ value: 1, label: 'רגיל' }, { value: 1.15, label: 'גדול' }, { value: 1.3, label: 'גדול מאוד' }]} />
            <Switch label="פחות תנועה" detail="מעברים בלי הנפשה" checked={state.settings.reduceMotion} onChange={(reduceMotion) => actions.setSettings({ reduceMotion })} />
            <Segmented label="פוקוס, המדריך המונפש" value={state.settings.mascot} onChange={(mascot) => actions.setSettings({ mascot })}
              options={[{ value: 'full', label: 'חוויה מלאה' }, { value: 'less', label: 'הופעה מופחתת' }, { value: 'off', label: 'ללא דמות' }]} />
            <p className={s.about}>{{ full: 'פוקוס מלווה את השיעורים ומגיב למה שקורה.', less: 'פוקוס מופיע רק ברגעים המשמעותיים, כמו סיום שיעור.', off: 'הלמידה נשארת מלאה, בלי הדמות.' }[state.settings.mascot]}</p>
            <Rows><Row title="קרדיטים לתמונות" detail="צלמים, מקורות ורישיונות" to="/me/credits" /></Rows>
            <div className={s.reset}><Button variant="quiet" icon="reset" onClick={() => dialog.current?.showModal()}>איפוס ההתקדמות</Button></div>
          </Section>
        </div>
      </div>
      <dialog ref={dialog} className={s.dialog} aria-labelledby="reset-title">
        <h2 id="reset-title">לאפס את ההתקדמות?</h2>
        <p>שיעורים, משימות ותוצאות מבחנים יימחקו מהמכשיר הזה. אי אפשר לשחזר אותם.</p>
        <div>
          <Button variant="danger" onClick={() => { actions.resetProgress(); dialog.current?.close() }}>איפוס ההתקדמות</Button>
          <Button variant="quiet" onClick={() => dialog.current?.close()}>ביטול</Button>
        </div>
      </dialog>
    </Screen>
  )
}
