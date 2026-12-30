import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { images } from '../content/images'
import { previews } from '../content/previews'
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
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    const layers = [...scene.current!.querySelectorAll('img')]
    const again = () => setAttempt((n) => n + 1)
    void Promise.allSettled(layers.map((img) => img.decode())).then((results) => {
      if (!active) return
      // With a layer missing the blurred preview stays, and the photo is tried again when the connection is back.
      if (results.every((r) => r.status === 'fulfilled')) setReady(true)
      else window.addEventListener('online', again, { once: true })
      notify.current?.()
    })
    return () => { active = false; window.removeEventListener('online', again) }
  }, [attempt])

  // Each full stop shrinks the opening by the square root of two, and the blur with it.
  const blur = Math.max(0, 1.35 * (Math.SQRT1_2 ** value - 0.09))
  return (
    <div ref={scene} data-ready={ready} className={cx(s.scene, className)} style={{ '--preview': `url("${previews.hero}")`, '--focus': images.hero.focus } as CSSProperties} role="img" aria-label={alt ?? images.hero.alt}>
      <div key={`back${attempt}`} className={s.back} style={{ filter: `blur(${blur.toFixed(3)}cqmax)`, transition: animate ? undefined : 'none' }}>
        <Layer name="hero-back" />
      </div>
      <Layer key={`subject${attempt}`} name="hero-subject" className={s.subject} />
    </div>
  )
}
