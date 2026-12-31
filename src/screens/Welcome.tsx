import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useCourseProgress } from '../lib/course'
import { hello, useName } from '../lib/guide'
import { actions, prefersReducedMotion, useStore } from '../lib/store'
import { Button } from '../ui/Button'
import { Field } from '../ui/Controls'
import { DepthScene } from '../ui/DepthScene'
import { Icon, type IconName } from '../ui/Icon'
import { Focus } from '../mascot/Focus'
import { Screen } from '../ui/Layout'
import s from './Welcome.module.css'

const BLADES = 11
const REACH = 1600
/** How wide the aperture is on each step, as a share of the photo's shorter side. The last one clears the frame. */
const OPEN = [0.3, 0.52, 1.7]

/** The photo is seen through an aperture that opens a little more with every step of the introduction. */
function Blades({ step }: { step: number }) {
  const svg = useRef<SVGSVGElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [open, setOpen] = useState(() => (prefersReducedMotion() ? OPEN[step] : 0.02))
  const from = useRef(open)

  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    watch.observe(svg.current!)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    const start = from.current, end = OPEN[step]
    if (prefersReducedMotion()) { from.current = end; setOpen(end); return }
    const began = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, Math.max(0, (now - began) / 1100))
      from.current = start + (end - start) * (1 - (1 - t) ** 4)
      setOpen(from.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [step])

  const { w, h } = box
  const cx = w / 2, cy = h * 0.5, r = open * Math.min(w, h)
  const at = (i: number): [number, number] => {
    const a = (i / BLADES) * 2 * Math.PI - open * 0.9
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  }
  const corners = Array.from({ length: BLADES }, (_, i) => at(i))
  return (
    <svg ref={svg} className={s.blades} aria-hidden>
      <path fillRule="evenodd" d={`M0 0H${w}V${h}H0Z M${corners.map((p) => p.join(' ')).join('L')}Z`} />
      {corners.map(([x, y], i) => {
        const [nx, ny] = at(i + 1), k = REACH / (Math.hypot(nx - x, ny - y) || 1)
        return <line key={i} x1={x} y1={y} x2={nx + (nx - x) * k} y2={ny + (ny - y) * k} />
      })}
    </svg>
  )
}

const ways: { icon: IconName; title: string; text: string }[] = [
  { icon: 'practice', title: 'קודם מנסים', text: 'נוגעים, ורואים מה קורה לתמונה.' },
  { icon: 'aperture', title: 'אחר כך מבינים', text: 'הסבר קצר, רעיון אחד בכל פעם.' },
  { icon: 'reset', title: 'וחוזרים על זה', text: 'שאלות קטנות בדרך. טעויות הן חלק מהלמידה.' },
]

/** A short introduction on the first visit: a name if they like, a few words on how it works, and the first lesson. */
export function Welcome() {
  const { done, next, resuming } = useCourseProgress()
  const saved = useStore().name
  const name = useName()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  const started = resuming || done > 0

  useEffect(() => {
    if (first.current) { first.current = false; return }
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])

  const leave = () => actions.setMet(true)
  // The lesson opens first, so the home screen does not flash on the way.
  const begin = async () => { await navigate(next.path, { viewTransition: true }); leave() }

  return (
    <Screen title="Focus Academy" bleed full>
      <div className={s.welcome}>
        <div className={s.view}>
          <DepthScene value={step === 2 ? 0 : 3} className={s.scene} />
          <Blades step={step} />
        </div>
        <header className={s.top}>
          <p dir="ltr">Focus Academy</p>
          <button type="button" aria-label="לדלג על ההיכרות" onClick={leave}>לדלג</button>
        </header>
        <div className={s.guide}><Focus place="meet" cue="meet" /></div>
        <div key={step} className={s.talk}>
          {step === 0 && (
            <form onSubmit={(e) => { e.preventDefault(); setStep(1) }}>
              <h1 ref={heading} tabIndex={-1}>היי! מה קורה?</h1>
              <p>שמעתי שבא לך ללמוד לצלם. איזה כיף!</p>
              <Field label="לפני שמתחילים, איך לקרוא לך?" detail="לא חובה. השם נשמר רק במכשיר הזה." value={saved} onChange={actions.setName} maxLength={20} />
              <Button onClick={() => setStep(1)}>{name ? 'נעים להכיר' : 'להמשיך בלי שם'}</Button>
            </form>
          )}
          {step === 1 && (
            <>
              <h1 ref={heading} tabIndex={-1}>{name ? `${hello('איזה כיף להכיר', name)}!` : 'איזה כיף שבאת!'}</h1>
              <p>אנחנו הולכים ללמוד צילום ביחד, צעד אחר צעד.</p>
              <p>לא צריך ידע מוקדם, ולא צריך לזכור הכול בפעם הראשונה.</p>
              <Button onClick={() => setStep(2)}>אז איך זה עובד?</Button>
            </>
          )}
          {step === 2 && (
            <>
              <h1 ref={heading} tabIndex={-1}>ככה נלמד ביחד</h1>
              <ul>{ways.map((w) => <li key={w.title}><Icon name={w.icon} size={26} /><p><b>{w.title}</b>{w.text}</p></li>)}</ul>
              <div className={s.actions}>
                <Button onClick={() => void begin()}>{started ? 'ממשיכים מאיפה שעצרנו' : 'לשיעור הראשון'}</Button>
                <Button variant="quiet" onClick={leave}>קודם להסתכל מסביב</Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Screen>
  )
}
