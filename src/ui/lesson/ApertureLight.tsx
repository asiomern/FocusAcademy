import { useId } from 'react'
import { exactStop } from '../../lib/optics'
import s from './ApertureLight.module.css'

const LENS = 196, SENSOR = 52, FROM = 360, MID = 84
/** Half of the widest opening, in the units of the drawing. */
const WIDE = 50
/** Three points of the scene. Each sends light through the whole opening, and each meets its own place on the sensor, upside down. */
const POINTS = [-24, 0, 24]
const RAYS = [-0.86, -0.43, 0, 0.43, 0.86]

/**
 * Light on its way through the aperture, from the side. The opening follows 1/f, and the light that arrives follows its area: every stop is half.
 * A smaller opening dims the whole sensor evenly and cuts nothing out of the picture, because every point still gets through.
 */
export function ApertureLight({ value }: { value: number }) {
  const id = useId()
  const open = Math.SQRT2 / exactStop(value) // 1 at f/1.4
  const light = open * open
  const gap = WIDE * open
  const slope = (y: number) => (y / (LENS - SENSOR)) * (FROM - LENS) // the line through the middle of the lens goes on straight
  // The eye sees halves as even steps, so the glow fades in even steps too.
  const glow = Math.max(0.07, 1 + Math.log2(light) / 7.6)
  const share = light > 0.9 ? 'כל האור' : `חלק אחד מ‑${Math.round(1 / light)} מהאור`
  return (
    <svg className={s.view} viewBox="0 0 360 176" role="img" aria-label={`מבט מהצד: ${share} עובר דרך הצמצם ומגיע לחיישן`}>
      <defs>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={SENSOR} cy={MID} r="70"><stop offset="0" stopColor="#ffdcb4" stopOpacity=".7" /><stop offset="1" stopColor="#ffdcb4" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}in`} gradientUnits="userSpaceOnUse" x1={FROM} x2={LENS} y1="0" y2="0"><stop offset="0" stopColor="#ffdcb4" stopOpacity=".08" /><stop offset="1" stopColor="#ffdcb4" stopOpacity=".3" /></linearGradient>
        <clipPath id={`${id}c`}><rect x="0" y="8" width="360" height="152" /></clipPath>
      </defs>
      <path className={s.body} d="M34 22h120v-4h66v132h-66v-4H34z" />
      <g clipPath={`url(#${id}c)`}>
        <rect x={SENSOR} y="23" width="90" height="122" fill={`url(#${id}g)`} opacity={glow} />
        {POINTS.map((y) => {
          const far = MID - slope(y)
          return (
            <g key={y}>
              {/* All that reaches the lens, and of it the part that gets through */}
              <path className={s.reach} d={`M${FROM} ${far - WIDE}L${LENS} ${MID - WIDE}V${MID + WIDE}L${FROM} ${far + WIDE}z`} />
              <path d={`M${FROM} ${far - gap}L${LENS} ${MID - gap}V${MID + gap}L${FROM} ${far + gap}z`} fill={`url(#${id}in)`} />
              <path className={s.through} d={`M${LENS} ${MID - gap}L${SENSOR} ${MID + y}L${LENS} ${MID + gap}z`} />
              {RAYS.map((r) => {
                const at = r * WIDE, passes = Math.abs(at) < gap
                return <path key={r} className={s.ray} data-passes={passes} d={`M${FROM} ${far + at}L${LENS} ${MID + at}${passes ? `L${SENSOR} ${MID + y}` : ''}`} />
              })}
            </g>
          )
        })}
      </g>
      <ellipse className={s.glass} cx={LENS + 10} cy={MID} rx="8" ry={WIDE + 6} />
      <path className={s.blade} d={`M${LENS - 4} ${MID - WIDE - 12}h7V${MID - gap}h-4z`} /><path className={s.blade} d={`M${LENS - 4} ${MID + WIDE + 12}h7V${MID + gap}h-4z`} />
      <rect className={s.sensor} x={SENSOR - 9} y={MID - 38} width="9" height="76" rx="2" />
      <rect x={SENSOR - 9} y={MID - 38} width="9" height="76" rx="2" fill="#ffe3c2" opacity={glow} />
      <text x="320" y="170">האור</text><text x={LENS} y="170">הצמצם</text><text x={SENSOR} y="170">החיישן</text>
    </svg>
  )
}
