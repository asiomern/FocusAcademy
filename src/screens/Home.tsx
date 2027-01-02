import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { course } from '../content/course'
import { chapterCover, chapterPath, chapterPicture, levelNumber, levelProgress, useCourseProgress, useGear } from '../lib/course'
import { finished, greeting, invitation, readiness, useName, useReturning } from '../lib/guide'
import { prefersReducedMotion } from '../lib/store'
import { ApertureRing } from '../ui/ApertureRing'
import { Button } from '../ui/Button'
import { Cover } from '../ui/Cover'
import { DepthScene } from '../ui/DepthScene'
import { useRemembered } from '../ui/Entry'
import { FilmStrip } from '../ui/FilmStrip'
import { Iris } from '../ui/Iris'
import { Focus } from '../mascot/Focus'
import { Screen, Section } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import { Row, Rows } from '../ui/Row'
import { TakeBack } from '../ui/TakeBack'
import s from './Home.module.css'

/** Every time the screen opens the ring turns by itself and the background melts away. It stops where the learner left it, or at f/1.4. */
function useRingIntro(max: number) {
  const [kept, keep] = useRemembered('ring', 0)
  // From the far end, so there is always a way to go.
  const [[play, from, to]] = useState(() => [!prefersReducedMotion(), kept > max / 2 ? 0 : max, kept] as const)
  const [value, setValue] = useState(play ? from : to)
  const [running, setRunning] = useState(play)
  const [photoReady, setPhotoReady] = useState(false)
  const frame = useRef(0), over = useRef(!play)
  useEffect(() => {
    if (!photoReady || over.current) return
    const start = performance.now() + 700
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1900))
      setValue(from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2))
      if (t < 1) frame.current = requestAnimationFrame(step)
      else { over.current = true; setRunning(false) }
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [photoReady, from, to])
  const take = (next: number) => { cancelAnimationFrame(frame.current); over.current = true; setRunning(false); setValue(next); keep(next) }
  return { value, running, take, photoReady: () => setPhotoReady(true) }
}

export function Home() {
  const { camera, lens } = useGear()
  const { done, next, level, resuming, beside, caughtUp, state } = useCourseProgress()
  const name = useName()
  const returning = useReturning()
  const back = returning && (resuming || done > 0)
  const ring = useRingIntro(lens.stops.length - 1)
  const at = course.indexOf(next.chapter)
  const here = levelProgress(level, state)
  const reached = next.lesson.steps ? state.lessonSteps[next.key] ?? 0 : 0
  const upcoming = [...course.slice(at), ...course.slice(0, at)].slice(0, 4)

  return (
    <Screen title="Focus Academy" bleed>
      <section className={s.hero}>
        <DepthScene value={ring.value} animate={!ring.running} className={s.scene} onReady={ring.photoReady} />
        <div className={s.heroText}>
          <h1 dir="ltr">Focus <span>Academy</span></h1>
          <p>ללמוד לראות את העולם אחרת</p>
        </div>
        <div className={s.ring}>
          <p id="ring-hint">מה יקרה לרקע אם נסובב את הטבעת?</p>
          <ApertureRing stops={lens.stops} value={ring.value} onChange={ring.take} busy={ring.running} />
        </div>
      </section>

      <div className={s.body}>
        <section className={s.next} aria-labelledby="hello">
          <div className={s.hello}>
            <div>
              <h2 id="hello">{greeting(name, back)}</h2>
              <p>{invitation({ caughtUp, beside, resuming, started: done > 0 })}</p>
            </div>
            <Focus place="home" cue="home" facts={{ returning: back }} className={s.focus} />
          </div>
          <div className={s.lesson}>
            <Photo image={next.lesson.opening?.image ?? chapterPicture(next.chapter)} sizes="(min-width: 56rem) 48rem, 100vw" eager />
            <div>
              <p>{next.chapter.title}</p>
              <h3>{next.lesson.title}</h3>
              {reached > 0 && <FilmStrip at={reached} total={next.lesson.steps!.length} label="התקדמות בשיעור" />}
              <Button wide to={next.path}>{caughtUp ? 'לחזור על השיעור' : resuming || done ? 'להמשיך ללמוד' : 'להתחיל ללמוד'}</Button>
            </div>
          </div>
        </section>
        <TakeBack />

        <Section title="מסלול הלימוד" aside={<Link to="/course" viewTransition>לכל הפרקים</Link>}>
          <div className={s.course}>
            <div className={s.progress}>
              <Iris ratio={here.done / here.total} label={`${level.title}: הושלמו ${here.done} מתוך ${here.total} שיעורים`} size={104} />
              <p><strong>{done ? finished(done) : 'הדרך מתחילה כאן'}</strong> ברמה {levelNumber(level)}, „{level.title}”: {here.done} מתוך {here.total}. כרגע {readiness(here)}.</p>
            </div>
            <ul className={s.rail}>
              {upcoming.map((c) => (
                <li key={c.id}>
                  <Link to={chapterPath(c.id)} viewTransition>
                    <Cover image={chapterCover(c)} ratio="4 / 3" sizes="(min-width: 56rem) 18rem, 68vw" />
                    <h3>{c.title}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <div className={s.split}>
          <Section title="לתרגל">
            <Rows>
              <Row icon="aperture" title="סימולטורים" detail="לשחק, ולראות מה משתנה בתמונה" to="/practice/simulators" />
              <Row icon="quiz" title="מבחנים" detail="לבדוק מה נשאר איתנו, עם הסברים בסוף" to="/practice/quizzes" />
              <Row icon="mission" title="משימות צילום" detail="לצאת עם המצלמה ולנסות באמת" to="/practice/missions" />
            </Rows>
          </Section>
          <Section title="הציוד שלי">
            <Link to="/camera" className={s.gear} viewTransition>
              {[camera, lens].map((g) => (
                <span key={g.id}><Photo image={g.image} ratio="1" sizes="(min-width: 56rem) 20rem, 50vw" /><bdi>{g.brand} {g.name}</bdi></span>
              ))}
            </Link>
          </Section>
        </div>
      </div>
    </Screen>
  )
}
