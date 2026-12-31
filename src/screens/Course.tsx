import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { course, levels } from '../content/course'
import type { Level } from '../content/types'
import { allLessons, chapterCover, chapterPath, chapterProgress, levelNumber, levelProgress } from '../lib/course'
import { finished, lessonCount, readiness } from '../lib/guide'
import { bring } from '../lib/scroll'
import { useStore } from '../lib/store'
import { Icon } from '../ui/Icon'
import { PageTitle, Screen } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import { PictureCard, PictureCards } from '../ui/PictureCard'
import { SoonTag } from '../ui/SoonTag'
import s from './Course.module.css'

const deep = allLessons.find((r) => r.lesson.kind === 'deep' && r.lesson.steps)!.path

/** When the level above closes, the page gets shorter. The header that was pressed stays under the finger. */
function hold(el: HTMLElement) {
  const top = el.getBoundingClientRect().top, until = performance.now() + 420
  const step = () => {
    const off = el.getBoundingClientRect().top - top
    if (Math.abs(off) >= 1) window.scrollBy({ top: off, behavior: 'instant' })
    if (performance.now() < until) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

function LevelPanel({ level, open, onToggle }: { level: Level; open: boolean; onToggle: () => void }) {
  const state = useStore()
  const header = useRef<HTMLButtonElement>(null)
  // The covers of a level are fetched when it is first opened, and kept after that.
  const [used, setUsed] = useState(open)
  if (open && !used) setUsed(true)
  const chapters = course.filter((c) => c.level === level.id).map((c) => ({ c, ...chapterProgress(c, state) }))
  const { done, ready, total } = levelProgress(level, state)
  return (
    <section className={s.level} data-open={open}>
      <h2>
        <button ref={header} type="button" className={s.head} aria-expanded={open} aria-controls={`level-${level.id}`} onClick={() => { hold(header.current!); onToggle() }}>
          <Photo image={level.image} sizes="(min-width: 56rem) 40rem, 80vw" eager className={s.picture} />
          <span className={s.words}>
            <span className={s.name}><span className="sr-only">רמה {levelNumber(level)}: </span>{level.title}</span>
            <span className={s.summary}>{level.summary}</span>
            <span className={s.status}>{chapters.length} פרקים, {lessonCount(total)}</span>
            <span className={s.state}>{ready ? readiness({ ready, total }) : <SoonTag />}</span>
            {done > 0 && <span className={s.state}>{finished(done)}</span>}
          </span>
          <Icon name="down" size={26} className={s.chevron} />
        </button>
      </h2>
      <div id={`level-${level.id}`} className={s.panel} inert={!open}>
        <div>
          <div className={s.inner}>
            <PictureCards ordered>
              {chapters.map(({ c, ...p }) => (
                <PictureCard key={c.id} to={chapterPath(c.id)} image={chapterCover(c)} title={c.title} number={course.indexOf(c) + 1} numberLabel={`פרק ${course.indexOf(c) + 1}`} grows held={!used}
                  detail={p.done ? `הושלמו ${p.done} מתוך ${p.total}` : p.ready ? readiness(p) : p.extraReady ? `שיעור מוכן אחד, ועוד ${p.total} בהכנה` : lessonCount(p.total)} soon={!p.ready && !p.extraReady} done={p.done === p.total} />
              ))}
            </PictureCards>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The open level is part of the address. Opening the course again starts with everything closed, and coming back from a chapter finds its level open. */
export function Course() {
  const [params, setParams] = useSearchParams()
  const open = params.get('level')
  const from = (useLocation().state as { from?: string } | null)?.from
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => { if (from) { const card = list.current?.querySelector(`a[href$="/course/${from}"]`); bring(card, true) } }, [from])
  return (
    <Screen title="מסלול הלימוד">
      <PageTitle title="מסלול הלימוד">מושג אחד בכל פעם, בשיעורים קצרים. מומלץ ללמוד לפי הסדר, אבל הכול פתוח. כבר מכירים את המושגים? <Link to={deep} className={s.deep} viewTransition>לשיעור ההעמקה על צמצם</Link></PageTitle>
      <div ref={list} className={s.levels}>
        {levels.map((level) => (
          <LevelPanel key={level.id} level={level} open={open === level.id}
            onToggle={() => setParams(open === level.id ? {} : { level: level.id }, { replace: true, preventScrollReset: true })} />
        ))}
      </div>
    </Screen>
  )
}
