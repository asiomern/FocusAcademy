import { useEffect, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '../../lib/store'
import { Button } from '../Button'
import { cx } from '../cx'
import s from './Film.module.css'

/**
 * A short opening film, drawn by the browser from photos the app already has. No video file.
 * A film is data: layers, each with its own keyframes on one shared timeline, and captions that carry the story without sound.
 * To add one: write a FilmScript next to lightPath.tsx and add its name to `films` in LessonOpening.
 */
export interface FilmLayer { id: string; className?: string; content: ReactNode; /** Offsets run from 0 to 1 over the whole film. Prefer transform and opacity. */ frames: Keyframe[] }
export interface FilmScript {
  /** In milliseconds. Eight to ten seconds. */
  duration: number
  /** Said to screen readers instead of the pictures. */
  label: string
  /** `at` is where the line appears. `still` is the moment that stands for it when motion is reduced. */
  captions: { at: number; still: number; text: string }[]
  layers: FilmLayer[]
}

const PATIENCE = 6000
const STILL = 2600

export function Film({ script, onEnd }: { script: FilmScript; /** `shown` is false when the pictures did not arrive in time. */ onEnd: (shown: boolean) => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const end = useRef(onEnd)
  const [line, setLine] = useState(-1)

  useEffect(() => {
    let active = true, timer = 0
    let running: Animation[] = []
    const layers = [...stage.current!.querySelectorAll<HTMLElement>('[data-layer]')]
    running = layers.map((el, i) => { const a = el.animate(script.layers[i].frames, { duration: script.duration, fill: 'both' }); a.pause(); return a })
    const finish = (shown: boolean) => { if (active) { active = false; clearInterval(timer); end.current(shown) } }

    const play = () => {
      if (!active) return
      const clock = running[0]
      if (prefersReducedMotion()) {
        // Still pictures, one for each line.
        let i = 0
        const show = () => { if (i === script.captions.length) { finish(true); return } running.forEach((a) => { a.currentTime = script.captions[i].still * script.duration }); setLine(i++) }
        show()
        timer = window.setInterval(show, STILL)
        return
      }
      running.forEach((a) => a.play())
      setLine(0)
      timer = window.setInterval(() => {
        const at = Number(clock.currentTime ?? 0) / script.duration
        setLine(script.captions.findLastIndex((c) => c.at <= at))
        if (at >= 1) finish(true)
      }, 80)
    }

    const pictures = [...stage.current!.querySelectorAll('img')].map((img) => img.decode())
    const late = window.setTimeout(() => finish(false), PATIENCE)
    Promise.all(pictures).then(() => { clearTimeout(late); play() }, () => { clearTimeout(late); finish(false) })
    return () => { active = false; clearInterval(timer); clearTimeout(late); running.forEach((a) => a.cancel()) }
  }, [script])

  return (
    <div className={s.film} data-playing={line >= 0}>
      <div ref={stage} className={s.stage} role="img" aria-label={script.label}>
        {script.layers.map((l) => <div key={l.id} data-layer={l.id} className={cx(s.layer, l.className)}>{l.content}</div>)}
      </div>
      <p className={s.caption} aria-hidden>{line >= 0 && <span key={line}>{script.captions[line].text}</span>}</p>
      <div className={s.bar}><span>הדמיה</span><Button variant="quiet" onClick={() => end.current(true)}>לדלג על הסרטון</Button></div>
    </div>
  )
}
