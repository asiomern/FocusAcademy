import { useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { allLessons, chapterPath, findLesson } from '../lib/course'
import { settle } from '../lib/guide'
import { actions, useStore } from '../lib/store'
import { Button } from '../ui/Button'
import { PageTitle, Screen } from '../ui/Layout'
import { LessonBlocks } from '../ui/LessonBlocks'
import { Pager } from '../ui/Pager'
import { LessonOpening } from '../ui/lesson/LessonOpening'
import { LessonPlayer } from '../ui/lesson/LessonPlayer'
import { SoonTag } from '../ui/SoonTag'
import { NotFound } from './Fallback'
import s from './Lesson.module.css'

export function Lesson() {
  const { chapterId, lessonId } = useParams()
  const { completedLessons } = useStore()
  const [params, setParams] = useSearchParams()
  const ref = findLesson(chapterId, lessonId)
  const key = ref?.key

  useEffect(() => { if (key && chapterId && lessonId) { actions.visitLesson(chapterId, lessonId); settle() } }, [key, chapterId, lessonId])
  if (!ref) return <NotFound />

  const at = allLessons.indexOf(ref)
  const previous = allLessons[at - 1], next = allLessons[at + 1]
  const done = completedLessons.includes(ref.key)

  if (ref.lesson.steps) return <LessonPlayer key={ref.key} lessonRef={ref} steps={ref.lesson.steps} />

  if (ref.lesson.opening && !params.has('step')) return <LessonOpening key={ref.key} lessonRef={ref} opening={ref.lesson.opening} first={ref.lesson.blocks} onStart={() => setParams({ step: '1' })} />

  return (
    <Screen title={ref.lesson.title} narrow>
      <article key={ref.key}>
        <PageTitle title={ref.lesson.title} back={{ to: chapterPath(ref.chapter.id), label: ref.chapter.title }}>
          {ref.lesson.blocks && 'שיעור לדוגמה, להמחשת המבנה'}
        </PageTitle>
        {ref.lesson.blocks ? (
          <>
            <LessonBlocks blocks={ref.lesson.blocks} />
            <div className={s.done}>
              <Button variant="quiet" icon="check" pressed={done} onClick={() => actions.toggleLesson(ref.key)}>{done ? 'השיעור הושלם' : 'סימון כהושלם'}</Button>
            </div>
          </>
        ) : (
          <div className={s.planned}>
            <SoonTag />
            <p>התוכן של השיעור הזה עוד לא נכתב. כשיהיה מוכן, הוא יכלול:</p>
            <ul><li>הסבר קצר</li><li>המחשה חזותית</li><li>התנסות או השוואה</li><li>משפט אחד לזכור</li></ul>
          </div>
        )}
        <Pager label="מעבר בין שיעורים" back={previous && <Button variant="quiet" to={previous.path}>לשיעור הקודם</Button>}
          forward={next && <Button to={next.path}>לשיעור הבא<span className="sr-only">: {next.lesson.title}</span></Button>} />
      </article>
    </Screen>
  )
}
