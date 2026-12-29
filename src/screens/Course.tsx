import { Link, useViewTransitionState } from 'react-router'
import { course, levels } from '../content/course'
import type { Chapter } from '../content/types'
import { allLessons, chapterPath, chapterProgress } from '../lib/course'
import { useStore } from '../lib/store'
import { PageTitle, Screen } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import { SoonTag } from '../ui/SoonTag'
import s from './Course.module.css'

const deep = allLessons.find((r) => r.lesson.kind === 'deep')!.path

function ChapterCard({ chapter, number }: { chapter: Chapter; number: number }) {
  const to = chapterPath(chapter.id)
  const opening = useViewTransitionState(to)
  const { done, total, ready } = chapterProgress(chapter, useStore())
  return (
    <li>
      <Link to={to} className={s.card} viewTransition>
        <Photo image={chapter.image} sizes="(min-width: 56rem) 45rem, 100vw" eager={number < 3}
          style={opening ? { viewTransitionName: 'chapter-photo' } : undefined} />
        <div className={s.text}>
          <span className={s.number} aria-hidden>{number}</span>
          <div>
            <h3><span className="sr-only">פרק {number}: </span>{chapter.title}</h3>
            <p>{done ? `${done} מתוך ${total} שיעורים הושלמו` : `${total} שיעורים`}{!ready && <SoonTag />}</p>
          </div>
        </div>
      </Link>
    </li>
  )
}

export const Course = () => (
  <Screen title="מסלול הלימוד">
    <PageTitle title="מסלול הלימוד">מושג אחד בכל פעם, בשיעורים קצרים. מומלץ ללמוד לפי הסדר, אבל הכול פתוח. כבר מכירים את המושגים? <Link to={deep} className={s.deep} viewTransition>לשיעור ההעמקה על צמצם</Link></PageTitle>
    {levels.map((level) => {
      const chapters = course.filter((c) => c.level === level.id)
      return chapters.length > 0 && (
        <section key={level.id} className={s.level}>
          <h2>{level.title}</h2><p>{level.summary}</p>
          <ol className={s.chapters}>{chapters.map((c) => <ChapterCard key={c.id} chapter={c} number={course.indexOf(c) + 1} />)}</ol>
        </section>
      )
    })}
  </Screen>
)
