import { useState } from 'react'
import { useParams } from 'react-router'
import { course } from '../content/course'
import { chapterPath, chapterProgress } from '../lib/course'
import { useStore } from '../lib/store'
import { Focus } from '../mascot/Focus'
import { justLeft } from '../mascot/director'
import { BackLink, Screen, Section } from '../ui/Layout'
import { Meter } from '../ui/Meter'
import { Photo } from '../ui/Photo'
import { Row, Rows } from '../ui/Row'
import { NotFound } from './Fallback'
import s from './Chapter.module.css'

export function Chapter() {
  const { chapterId } = useParams()
  const state = useStore()
  const [left] = useState(justLeft)
  const chapter = course.find((c) => c.id === chapterId)
  if (!chapter) return <NotFound />
  const { done, total } = chapterProgress(chapter, state)
  return (
    <Screen title={chapter.title} bleed>
      <header className={s.hero}>
        <Photo image={chapter.image} eager style={{ viewTransitionName: 'chapter-photo' }} />
        <div className={s.title}>
          <BackLink to="/course" label="מסלול הלימוד" />
          <h1>{chapter.title}</h1>
          <p>{chapter.summary}</p>
        </div>
      </header>
      <div className={s.body}>
        <div className={s.progress}>
          <div>
            <p className={s.count}>{done} מתוך {total} שיעורים הושלמו</p>
            <Meter done={done} total={total} label="התקדמות בפרק" />
          </div>
          {left && <Focus place="chapter" cue="left" facts={left} />}
        </div>
        {chapter.topics.map((topic) => (
          <Section key={topic.title} title={topic.title}>
            <Rows>
              {topic.lessons.map((l) => (
                <Row key={l.id} title={l.title} detail={l.kind === 'micro' ? 'שיעור קצר' : l.kind === 'deep' ? 'שיעור מלא להעמקה. מומלץ אחרי השיעורים הקצרים' : l.blocks && 'שיעור לדוגמה'} soon={!l.steps && !l.blocks}
                  to={`${chapterPath(chapter.id)}/${l.id}`} done={state.completedLessons.includes(l.key ?? `${chapter.id}/${l.id}`)} />
              ))}
            </Rows>
          </Section>
        ))}
      </div>
    </Screen>
  )
}
