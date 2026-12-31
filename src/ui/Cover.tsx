import type { CSSProperties } from 'react'
import type { ImageId } from '../content/images'
import { cx } from './cx'
import { irisShape } from './Iris'
import { Photo } from './Photo'
import s from './Cover.module.css'

const { hole, edges } = irisShape(0.42)

/** The cover of a chapter or a lesson. Without a picture it is drawn, so a lesson never waits for its cover. Decorative: the title is always next to it. */
export function Cover({ image, sizes, eager, ratio, className, style }: { image?: ImageId; sizes?: string; eager?: boolean; ratio?: string; className?: string; style?: CSSProperties }) {
  if (image) return <Photo image={image} sizes={sizes} eager={eager} ratio={ratio} className={className} style={style} />
  return (
    <svg className={cx(s.drawn, className)} data-cover="drawn" viewBox="-62 -46 150 100" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ aspectRatio: ratio, ...style }}>
      <path className={s.hole} d={hole} /><path d={edges} />
    </svg>
  )
}
