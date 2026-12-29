import type { SceneView, Target } from '../../content/types'
import s from './SideView.module.css'

const GROUND = 118
const shapes: Record<Target['kind'], string> = {
  person: 'M0 34a12 12 0 1 1 .1 0zM-15 66a15 15 0 0 1 30 0v24h-5v28h-20v-28h-5z',
  eye: 'M-15 78q15 -17 30 0q-15 17 -30 0zM5 78a5 5 0 1 0 -10 0a5 5 0 1 0 10 0z',
  ear: 'M-6 94c-9 -10 -8 -32 5 -32c14 0 14 16 6 22c-4 3 -2 12 -11 10z',
  rock: 'M-24 118l6 -20l14 -8l16 6l12 22z',
  tree: 'M0 44l18 40h-9l12 24h-17v10h-8v-10h-17l12 -24h-9z',
  mountain: 'M-52 118l30 -62l12 16l18 -40l24 86z',
}

/** Seen from the side, camera on the right. The green band is the calculated sharp zone; whatever is outside it is blurred. */
export function SideView({ view, near, far, label }: { view: SceneView; near?: number; far?: number; label: string }) {
  const x = (m: number) => 318 - (Math.log(Math.min(view.to, Math.max(view.from, m)) / view.from) / Math.log(view.to / view.from)) * 310
  const band = near !== undefined && far !== undefined
  return (
    <svg className={s.view} viewBox="0 0 360 170" role="img" aria-label={label}>
      <line className={s.ground} x1="0" x2="360" y1={GROUND} y2={GROUND} />
      {band && <rect className={s.band} x={x(far)} y="8" width={Math.max(2, x(near) - x(far))} height={GROUND - 8} />}
      {view.targets.map((t, i) => {
        const sharp = !band || (t.at >= near && t.at <= far)
        return (
          <g key={t.label} style={{ transform: `translateX(${x(t.at)}px)` }}>
            <path d={shapes[t.kind]} className={s.target} data-sharp={sharp} fillRule="evenodd" />
            <text className={s.text} y={i % 2 ? 158 : 138}>{t.label}{band && (sharp ? ': בפוקוס' : ': לא בפוקוס')}</text>
          </g>
        )
      })}
      <g className={s.camera}><rect x="336" y="66" width="22" height="24" rx="4" /><rect x="326" y="69" width="11" height="18" rx="2" /></g>
    </svg>
  )
}
