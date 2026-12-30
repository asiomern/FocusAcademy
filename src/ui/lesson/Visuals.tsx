import { useEffect, useId, useRef } from 'react'
import { brightness, timeShare, toneName, toneOf } from '../../lib/exposure'
import { prefersReducedMotion } from '../../lib/store'
import { DepthScene } from '../DepthScene'
import { imageUrl } from '../Photo'
import { ApertureBlades } from './ApertureBlades'
import s from './Visuals.module.css'

/** The demo photo with more or less light. Only the brightness changes. With `unveil`, light spreads over it slowly, as when a cap comes off. */
export const Exposed = ({ level, unveil }: { level: number; unveil?: boolean }) => (
  <div className={s.exposed} data-unveil={unveil && (level < -8 ? 'dark' : 'lit')} role="img" aria-label={level < -8 ? 'תמונה שחורה' : `תמונה של אריה: ${toneName[toneOf(level)]}`}>
    <div style={{ filter: `brightness(${brightness(level).toFixed(3)})` }}><DepthScene value={3} className={s.scene} alt="" /></div>
  </div>
)

/** The opening in the lens, with no numbers. Size runs from 0 to 4. */
export const Opening = ({ size }: { size: number }) => (
  <div className={s.opening} role="img" aria-label={`להבים סביב פתח ${size < 2 ? 'קטן' : size > 2 ? 'גדול' : 'בינוני'}`}><ApertureBlades value={5.2 - size * 1.3} /></div>
)

const CYCLE = 3200
const ROUND = 2 * Math.PI * 30

/** The curtain in front of the sensor and a clock. Loops on its own for a `length`, or follows `live` while a button is held. */
export function Shutter({ length, live }: { length?: number; live?: { open: boolean; share: number } }) {
  const upper = useRef<SVGRectElement>(null), lower = useRef<SVGRectElement>(null), hand = useRef<SVGCircleElement>(null)
  const clip = useId()
  const share = live ? Math.min(1, live.share) : timeShare(length ?? 2)
  useEffect(() => {
    if (live || prefersReducedMotion()) return
    const start = 0.08, end = start + share * 0.86
    const slide = (y: number) => [{ transform: 'none', offset: 0 }, { transform: 'none', offset: start }, { transform: `translateY(${y}px)`, offset: start + 0.015 }, { transform: `translateY(${y}px)`, offset: end }, { transform: 'none', offset: Math.min(1, end + 0.015) }, { transform: 'none', offset: 1 }]
    const options = { duration: CYCLE, iterations: Infinity }
    const running = [
      upper.current!.animate(slide(-42), options), lower.current!.animate(slide(42), options),
      hand.current!.animate([{ strokeDashoffset: ROUND, offset: 0 }, { strokeDashoffset: ROUND, offset: start }, { strokeDashoffset: ROUND * (1 - share), offset: end }, { strokeDashoffset: ROUND * (1 - share), offset: 1 }], options),
    ]
    return () => running.forEach((a) => a.cancel())
  }, [Boolean(live), share])
  const shift = live?.open ? 42 : 0
  return (
    <svg className={s.shutter} viewBox="0 0 300 116" role="img" aria-label={live ? `הווילון ${live.open ? 'פתוח' : 'סגור'}` : `וילון שנפתח ונסגר, ושעון: זמן ${share < 0.15 ? 'קצר' : share > 0.3 ? 'ארוך' : 'בינוני'}`}>
      <defs><clipPath id={clip}><rect x="28" y="16" width="124" height="84" rx="3" /></clipPath></defs>
      <rect className={s.frame} x="20" y="8" width="140" height="100" rx="8" />
      <g clipPath={`url(#${clip})`}>
        <rect className={s.sensor} x="28" y="16" width="124" height="84" />
        <rect ref={upper} className={s.curtain} x="28" y="16" width="124" height="42" style={{ transform: `translateY(${-shift}px)` }} />
        <rect ref={lower} className={s.curtain} x="28" y="58" width="124" height="42" style={{ transform: `translateY(${shift}px)` }} />
      </g>
      <g transform="translate(226 58)">
        <circle className={s.dial} r="46" />
        <circle ref={hand} className={s.time} r="30" strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - share)} transform="rotate(-90)" />
        <path className={s.marks} d="M0 -46v-6M46 0h-4M0 46v-4M-46 0h4" />
      </g>
    </svg>
  )
}

/** From the lion, through the lens, to the sensor. `part` lights one station; `cap` stops the light at the lens. With `moves`, the cap is taken off and put back in motion. */
export function Journey({ part, cap, moves }: { part?: number; cap?: boolean; moves?: boolean }) {
  const id = useId()
  const lit = (i: number) => part === undefined || part === i
  return (
    <svg className={s.journey} viewBox="0 0 360 180" role="img" aria-label={cap ? 'האור מהאריה נעצר במכסה שעל העדשה' : 'האור יוצא מהאריה, עובר בעדשה ומגיע לחיישן'}>
      <defs>
        <clipPath id={`${id}c`}><circle cx="300" cy="90" r="46" /></clipPath>
        <linearGradient id={`${id}b`} x1="1" x2="0"><stop offset="0" stopColor="#ffdcb4" stopOpacity=".25" /><stop offset="1" stopColor="#ffdcb4" stopOpacity=".75" /></linearGradient>
      </defs>
      <path className={s.body} d="M24 44h34l10 -14h44l10 14h26v92H24z" />
      <path className={s.barrel} d="M148 52h34v76h-34z" />
      <path className={s.beam} data-lit={lit(0)} d={cap === undefined ? 'M276 52L172 58V122L276 128z' : 'M276 52L190 57V123L276 128z'} fill={`url(#${id}b)`} />
      <g className={s.inside} data-shut={Boolean(cap)}>
        {cap !== undefined && <path d="M190 57L172 58V122L190 123z" fill="#ffdcb4" fillOpacity=".25" />}
        <path className={s.beam} data-lit={lit(1) || lit(2)} d="M166 58L52 74V106L166 122z" fill={`url(#${id}b)`} />
      </g>
      <ellipse className={s.glass} data-lit={lit(1)} cx="168" cy="90" rx="9" ry="35" />
      {cap !== undefined && <rect className={s.cap} data-cap={cap ? 'on' : 'off'} data-moves={moves} x="182" y="48" width="9" height="84" rx="3" />}
      <rect className={s.plate} data-lit={!cap && lit(2)} x="42" y="62" width="9" height="56" rx="2" />
      <g data-lit={lit(0)} className={s.source}><image href={imageUrl('hero-640.webp')} x="232" y="38" width="156" height="104" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}c)`} /><circle className={s.ring} cx="300" cy="90" r="46" /></g>
      <text x="300" y="164">האריה</text><text x="168" y="164">העדשה</text><text x="58" y="164">החיישן</text>
    </svg>
  )
}
