import { useState, type CSSProperties } from 'react'
import { useParams } from 'react-router'
import { course } from '../content/course'
import { images } from '../content/images'
import { previews } from '../content/previews'
import { chapterCover, chapterPath, chapterPicture, chapterProgress, coursePath, lessonCover } from '../lib/course'
import { lessonCount, readiness } from '../lib/guide'
import { useStore } from '../lib/store'
import { Focus } from '../mascot/Focus'
import { justLeft } from '../mascot/director'
import { BackLink, Screen, Section } from '../ui/Layout'
import { Meter } from '../ui/Meter'
import { Photo } from '../ui/Photo'
import { PictureCard, PictureCards } from '../ui/PictureCard'
import { NotFound } from './Fallback'
import s from './Chapter.module.css'

export function Chapter() {
  const { chapterId } = useParams()
  const state = useStore()
  const [left] = useState(justLeft)
  const chapter = course.find((c) => c.id === chapterId)
  if (!chapter) return <NotFound />
  const { done, ready, total, extraReady } = chapterProgress(chapter, state)
  const picture = chapterPicture(chapter)
  return (
    <Screen title={chapter.title} bleed>
      <header className={s.hero} style={{ '--glow': `url("${previews[picture]}")` } as CSSProperties}>
        <Photo image={picture} alt={chapterCover(chapter) ? images[picture].alt : ''} eager sizes="(min-width: 56rem) 34rem, 100vw" style={{ viewTransitionName: 'chapter-photo' }} />
        <div className={s.title}>
          <BackLink to={coursePath(chapter)} state={{ from: chapter.id }} label="מסלול הלימוד" />
          <h1>{chapter.title}</h1>
          <p>{chapter.summary}</p>
        </div>
      </header>
      <div className={s.body}>
        <div className={s.progress}>
          <div>
            <p className={s.count}>{ready || done ? `הושלמו ${done} מתוך ${lessonCount(total)}` : `${lessonCount(total)} בהכנה`}.{ready > 0 && ready < total && ` ${readiness({ ready, total })}.`}{!ready && !left && extraReady > 0 && ' בינתיים מחכה כאן שיעור מוכן אחד.'}</p>
            <Meter done={done} ready={ready} total={total} label="התקדמות בפרק" />
          </div>
          {left && <Focus place="chapter" cue="left" facts={left} />}
        </div>
        {chapter.topics.map((topic) => (
          <Section key={topic.title} title={topic.title}>
            <PictureCards>
              {topic.lessons.map((l) => (
                <PictureCard key={l.id} title={l.title} image={lessonCover({ chapter, lesson: l })} detail={l.kind === 'micro' ? 'שיעור קצר' : l.kind === 'deep' ? 'שיעור מלא להעמקה. מומלץ אחרי השיעורים הקצרים' : l.blocks && 'שיעור לדוגמה'} soon={!l.steps && !l.blocks}
                  to={`${chapterPath(chapter.id)}/${l.id}`} done={state.completedLessons.includes(l.key ?? `${chapter.id}/${l.id}`)} />
              ))}
            </PictureCards>
          </Section>
        ))}
      </div>
    </Screen>
  )
}
