import { useRef, useState, type CSSProperties } from 'react'
import { images } from '../../content/images'
import { previews } from '../../content/previews'
import type { Opening } from '../../content/types'
import { chapterPath, type LessonRef } from '../../lib/course'
import { saveData, usePreload } from '../../lib/preload'
import { actions, prefersReducedMotion, useStore } from '../../lib/store'
import { Focus } from '../../mascot/Focus'
import { Button } from '../Button'
import { Film, type FilmScript } from '../film/Film'
import { lightPath } from '../film/lightPath'
import { BackLink, Screen } from '../Layout'
import { Photo } from '../Photo'
import s from './LessonOpening.module.css'

const films: Record<NonNullable<Opening['film']>, FilmScript> = { 'light-path': lightPath }

/** Before the lesson: one photo and a question worth following. A film plays by itself only the first time. */
export function LessonOpening({ lessonRef, opening, first, onStart }: { lessonRef: LessonRef; opening: Opening; /** What comes after, fetched ahead. */ first: unknown; onStart: () => void }) {
  const { chapter, lesson, key } = lessonRef
  const seen = useStore().seenFilms.includes(key)
  const [playing, setPlaying] = useState(() => Boolean(opening.film) && !seen && !prefersReducedMotion() && !saveData())
  const title = useRef<HTMLHeadingElement>(null)
  usePreload(playing ? undefined : first)
  const ended = (shown: boolean) => {
    if (shown) actions.sawFilm(key)
    setPlaying(false)
    title.current?.focus({ preventScroll: true })
  }
  return (
    <Screen title={lesson.title} bleed full>
      <div className={s.opening} style={{ '--glow': `url("${previews[opening.image]}")` } as CSSProperties}>
        <Photo image={opening.image} alt={images[opening.image].alt} eager sizes="(min-width: 56rem) 50rem, 100vw" className={s.photo} />
        {!playing && <div className={s.back}><BackLink to={chapterPath(chapter.id)} label={chapter.title} /></div>}
        <div className={s.words} data-waiting={playing} inert={playing}>
          <h1 ref={title} tabIndex={-1}>{lesson.title}</h1>
          <p className={s.hook}>{opening.hook}</p>
          <div className={s.invite}>
            <div>{opening.lines.map((line) => <p key={line}>{line}</p>)}</div>
            {!playing && <Focus place="opening" cue="opening" className={s.focus} />}
          </div>
          <div className={s.go}>
            <Button wide onClick={onStart}>{opening.go}</Button>
            {opening.film && <Button variant="text" icon="play" onClick={() => setPlaying(true)}>{seen ? 'לצפות שוב בסרטון' : 'לצפות בסרטון הפתיחה'}</Button>}
          </div>
        </div>
        {playing && opening.film && <Film script={films[opening.film]} onEnd={ended} />}
      </div>
    </Screen>
  )
}
