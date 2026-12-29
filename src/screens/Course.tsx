import { Link, useViewTransitionState } from 'react-router'
import { course } from '../content/course'
import type { Chapter } from '../content/types'
import { chapterPath, chapterProgress } from '../lib/course'
import { useStore } from '../lib/store'
import { PageTitle, Screen } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import s from './Course.module.css'

function ChapterCard({ chapter, number }: { chapter: Chapter; number: number }) {
  const to = chapterPath(chapter.id)
  const opening = useViewTransitionState(to)
  const { done, total } = chapterProgress(chapter, useStore())
  return (
    <li>
      <Link to={to} className={s.card} viewTransition>
        <Photo image={chapter.image} sizes="(min-width: 56rem) 45rem, 100vw" eager={number < 3}
          style={opening ? { viewTransitionName: 'chapter-photo' } : undefined} />
        <div className={s.text}>
          <span className={s.number} aria-hidden>{number}</span>
          <div>
            <h2><span className="sr-only">פרק {number}: </span>{chapter.title}</h2>
            <p>{done ? `${done} מתוך ${total} שיעורים הושלמו` : `${total} שיעורים`}</p>
          </div>
        </div>
      </Link>
    </li>
  )
}

export const Course = () => (
  <Screen title="מסלול הלימוד">
    <PageTitle title="מסלול הלימוד">שבעה פרקים, מהצילום הראשון ועד פורטרט. מומלץ ללמוד לפי הסדר, אבל הכול פתוח.</PageTitle>
    <ol className={s.chapters}>{course.map((c, i) => <ChapterCard key={c.id} chapter={c} number={i + 1} />)}</ol>
  </Screen>
)
