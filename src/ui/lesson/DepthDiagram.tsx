import s from './DepthDiagram.module.css'

const LENGTH = 9 // metres shown
const x = (m: number) => 326 - Math.min(LENGTH, m) * 34

/** Side view of the scene, to scale along the ground. The green band is what looks sharp. */
export function DepthDiagram({ distance, near, far, label }: { distance: number; near: number; far: number; label: string }) {
  const left = x(far), width = Math.max(1.6, x(near) - left)
  return (
    <svg className={s.diagram} viewBox="0 0 360 200" role="img" aria-label={label}>
      <line className={s.ground} x1="0" x2="360" y1="164" y2="164" />
      {Array.from({ length: 8 }, (_, i) => i + 1).map((m) => (
        <g key={m}><line className={s.tick} x1={x(m)} x2={x(m)} y1="164" y2="169" /><text className={s.text} x={x(m)} y="184">{m}</text></g>
      ))}
      <text className={s.text} x="336" y="184">מ׳</text>
      <path className={s.tree} d={`M${x(7.6)} 40l17 58h-10l13 38h-17v28h-6v-28h-17l13-38h-10z`} />
      <path className={s.tree} d={`M${x(8.5)} 62l14 46h-8l11 32h-14v24h-6v-24h-14l11-32h-8z`} />
      <g className={s.person} style={{ transform: `translateX(${x(distance)}px)` }}>
        <circle cy="70" r="11" /><path d="M-13 96a13 13 0 0 1 26 0v30h-5v38H-8v-38h-5z" />
      </g>
      <rect className={s.band} x={left} y="18" width={width} height="146" />
      <g className={s.camera}>
        <rect x="325" y="70" width="24" height="26" rx="4" /><rect x="331" y="64" width="12" height="8" rx="2" /><rect x="309" y="73" width="17" height="20" rx="2" /><rect className={s.mount} x="324" y="72" width="2.5" height="22" />
        <path className={s.leg} d="M337 96v14M337 110l-11 54M337 110l11 54M337 110v54" />
      </g>
    </svg>
  )
}
