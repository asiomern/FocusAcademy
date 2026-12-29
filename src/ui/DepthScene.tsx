import { images } from '../content/images'
import { cx } from './cx'
import { imageUrl } from './Photo'
import s from './DepthScene.module.css'

/**
 * One photo split into background and subject, so the background can blur on its own.
 * `value` is the position on the aperture scale: 0 = widest (softest background).
 */
export function DepthScene({ value, animate = true, className }: { value: number; animate?: boolean; className?: string }) {
  // Each full stop shrinks the opening by the square root of two, and the blur with it.
  const blur = Math.max(0, 1.35 * (Math.SQRT1_2 ** value - 0.09))
  const position = images.hero.focus
  return (
    <div className={cx(s.scene, className)} role="img" aria-label={images.hero.alt}>
      <div className={s.back} style={{ filter: `blur(${blur.toFixed(3)}cqmax)`, transition: animate ? undefined : 'none' }}>
        <img src={imageUrl('hero-back.webp')} alt="" style={{ objectPosition: position }} draggable={false} />
      </div>
      <img className={s.subject} src={imageUrl('hero-subject.webp')} alt="" style={{ objectPosition: position }} draggable={false} />
    </div>
  )
}
