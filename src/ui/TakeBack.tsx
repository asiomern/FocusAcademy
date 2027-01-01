import { lessonCount } from '../lib/guide'
import { actions, useKept } from '../lib/store'
import { Button } from './Button'
import s from './TakeBack.module.css'

const list = new Intl.ListFormat('he', { type: 'conjunction' })

/** Almost never here. An old tab wrote over progress, and it may have been on purpose, so the learner decides. Nothing waits for the answer. */
export function TakeBack() {
  const kept = useKept()
  if (!kept) return null
  const { completedLessons: l, completedMissions: m, quizResults: q } = kept
  const what = [l.length && lessonCount(l.length), m.length && (m.length === 1 ? 'משימה אחת' : `${m.length} משימות`), q.length && (q.length === 1 ? 'תוצאה של מבחן אחד' : `${q.length} תוצאות מבחנים`)].filter((x) => typeof x === 'string')
  return (
    <section className={s.box} aria-labelledby="take-back">
      <h2 id="take-back">נשמרה כאן התקדמות נוספת</h2>
      <p>האתר היה פתוח גם בלשונית ישנה, וחלק מההתקדמות לא מופיע עכשיו: {what.length ? list.format(what) : 'המקום שבו עצרנו בשיעור'}. להחזיר?</p>
      <div>
        <Button onClick={actions.takeBack}>להחזיר את ההתקדמות</Button>
        <Button variant="quiet" onClick={actions.leaveOut}>להשאיר כמו עכשיו</Button>
      </div>
    </section>
  )
}
