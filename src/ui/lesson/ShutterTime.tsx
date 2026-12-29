import s from './ShutterTime.module.css'

const GRID: Record<number, [number, number]> = { 4: [4, 1], 30: [10, 3], 250: [25, 10], 1000: [40, 25] }
const PER_METRE = 180, SPEED = 4 // the frame is two metres wide, the ball rolls four metres a second

/** One second cut into equal parts with one of them lit, and what a rolling ball does in that time. Both are to scale. */
export function ShutterTime({ parts }: { parts: number }) {
  const [cols, rows] = GRID[parts]
  const w = 360 / cols, h = 100 / rows
  const path = (SPEED / parts) * PER_METRE
  const solid = (40 / (40 + path)) ** 0.6
  return (
    <div className={s.box}>
      <svg viewBox="0 0 360 130" role="img" aria-label={`כדור מתגלגל בצילום של 1/${parts} שנייה: ${path > 10 ? 'מרוח' : 'חד'}`}>
        <defs><linearGradient id="smear"><stop offset="0" stopColor="#dba274" stopOpacity={path > 10 ? 0.15 : 1} /><stop offset=".25" stopColor="#dba274" /><stop offset=".75" stopColor="#dba274" /><stop offset="1" stopColor="#dba274" stopOpacity={path > 10 ? 0.15 : 1} /></linearGradient></defs>
        <path className={s.tree} d="M306 20l20 42h-10l14 32h-20v16h-8v-16h-20l14 -32h-10z" />
        <line className={s.ground} x1="0" x2="360" y1="110" y2="110" />
        <rect x={150 - path / 2 - 20} y="70" width={40 + path} height="40" rx="20" fill="url(#smear)" opacity={solid} />
        {path < 10 && <path className={s.seam} d="M150 70v40M130 90h40M137 75q13 15 0 30M163 75q-13 15 0 30" />}
      </svg>
      <p className={s.label}>שנייה אחת, מחולקת ל‑{parts}. רק החלק המואר הוא זמן הצילום.</p>
      <svg viewBox="0 0 360 100" role="img" aria-label={`חלק אחד מתוך ${parts} מואר`} preserveAspectRatio="none">
        <defs><pattern id="cells" width={w} height={h} patternUnits="userSpaceOnUse"><rect className={s.cell} width={w} height={h} strokeWidth={parts > 500 ? 0.4 : 0.8} /></pattern></defs>
        <rect width="360" height="100" fill="url(#cells)" />
        <rect className={s.lit} x={360 - w} width={w} height={h} />
      </svg>
    </div>
  )
}
