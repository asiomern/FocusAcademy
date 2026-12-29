import { useEffect, useRef, useState } from 'react'
import { images } from '../content/images'
import { cx } from './cx'
import { imageUrl } from './Photo'
import s from './DepthScene.module.css'

function Layer({ name, className }: { name: 'hero-back' | 'hero-subject'; className?: string }) {
  return (
    <picture>
      <source media="(max-width: 55.99rem)" srcSet={imageUrl(`${name}-phone.webp`)} />
      <img className={className} src={imageUrl(`${name}.webp`)} alt="" fetchPriority="high" style={{ objectPosition: images.hero.focus }} draggable={false} />
    </picture>
  )
}

/**
 * One photo split into background and subject, so the background can blur on its own.
 * `value` is the position on the aperture scale: 0 = widest (softest background).
 * The two layers appear together, so a slow connection never shows the background alone.
 */
export function DepthScene({ value, animate = true, className, alt, onReady }: { value: number; alt?: string; animate?: boolean; className?: string; onReady?: () => void }) {
  const scene = useRef<HTMLDivElement>(null)
  const notify = useRef(onReady)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let active = true
    const layers = [...scene.current!.querySelectorAll('img')]
    void Promise.allSettled(layers.map((img) => img.decode())).then(() => {
      if (!active) return
      setReady(true)
      notify.current?.()
    })
    return () => { active = false }
  }, [])

  // Each full stop shrinks the opening by the square root of two, and the blur with it.
  const blur = Math.max(0, 1.35 * (Math.SQRT1_2 ** value - 0.09))
  return (
    <div ref={scene} data-ready={ready} className={cx(s.scene, className)} role="img" aria-label={alt ?? images.hero.alt}>
      <div className={s.back} style={{ filter: `blur(${blur.toFixed(3)}cqmax)`, transition: animate ? undefined : 'none' }}>
        <Layer name="hero-back" />
      </div>
      <Layer name="hero-subject" className={s.subject} />
    </div>
  )
}
