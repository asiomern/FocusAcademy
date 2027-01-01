import { courseProgress, coursePath, chapterProgress, nextInChapter, nextOnPath, type LessonRef } from '../../lib/course'
import { useStore } from '../../lib/store'
import { Button } from '../Button'
import { Success } from '../Feedback'
import { Iris } from '../Iris'
import s from './LessonEnd.module.css'

/** After the last step: what was achieved, and where to go. Only a written lesson gets a button. */
export function LessonEnd({ lessonRef }: { lessonRef: LessonRef }) {
  const { chapter, lesson } = lessonRef
  const state = useStore()
  const { done, total } = chapterProgress(chapter, state)
  const all = courseProgress(state), course = all.done === all.total
  const following = nextInChapter(lessonRef)
  const planned = following || lesson.extra ? undefined : nextOnPath(lessonRef)
  return (
    <div className={s.end}>
      <Success place="end" cue="lesson-done" facts={{ course }} name={lesson.title}>
        <h2 tabIndex={-1} data-step-title>{done === total && !lesson.extra ? 'הפרק כולו מאחוריך.' : 'עוד שיעור מאחוריך.'}</h2>
        <p>השלמת את השיעור</p>
      </Success>
      {lesson.extra ? <p className={s.next}><small>שיעור העמקה</small>מעבר לשיעורי הפרק „{chapter.title}”</p> : <div className={s.progress}>
        <Iris ratio={done / total} size={72} label={`${done} מתוך ${total} שיעורים בפרק הושלמו`} />
        <p aria-hidden><b>{done} מתוך {total}</b> שיעורים בפרק „{chapter.title}”</p>
      </div>}
      {following && <p className={s.next}><small>השיעור הבא</small>{following.lesson.title}</p>}
      {planned && <p className={s.next}><small>השיעור הבא עוד בהכנה</small>{planned.lesson.title}</p>}
      <nav className={s.go} aria-label="לאן ממשיכים">
        {following ? <Button to={following.path}>לשיעור הבא</Button> : <Button to={coursePath(chapter)}>חזרה למסלול הלימוד</Button>}
        {following ? <Button variant="quiet" to={coursePath(chapter)}>חזרה למסלול הלימוד</Button> : <Button variant="quiet" to="/practice">לתרגל את מה שלמדנו</Button>}
      </nav>
    </div>
  )
}
