import { useEffect, useRef, useState } from 'react'
import { saveData } from '../lib/preload'
import { prefersReducedMotion } from '../lib/store'
import { cx } from './cx'
import { imageUrl } from './Photo'
import s from './Buddy.module.css'

/**
 * Everything the character can do. A move is one row of equal frames on a transparent background, and starts and ends near `rest`.
 * To add one: save `public/images/focus/<name>.webp` and add a line here.
 */
const moves = {
  wave: { frames: 12, frameMs: 130, times: 2, label: 'פוקוס, דמות של מצלמה, מנופף לשלום' },
} satisfies Record<string, { frames: number; frameMs: number; times: number; label: string }>
export type Move = keyof typeof moves

/** Places where a move was already played. It greets once per visit to the app, not on every return to the screen. */
const played = new Set<string>()

/** Focus, the character. A light still is always there. The moving frames are fetched only when it comes into view, play briefly, and leave the still again. */
export function Buddy({ move, place, className }: { move: Move; /** Tells one appearance from another. */ place: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null), strip = useRef<HTMLImageElement>(null)
  const [phase, setPhase] = useState<'still' | 'loading' | 'moving'>('still')
  const { frames, frameMs, times, label } = moves[move]

  useEffect(() => {
    if (played.has(place) || prefersReducedMotion() || saveData()) return
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { watch.disconnect(); setPhase('loading') } }, { threshold: 0.7, rootMargin: '0px 0px -80px' }) // clear of the tab bar
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [place])

  const loading = phase !== 'still'
  useEffect(() => {
    const img = strip.current
    if (!loading || !img) return
    let running: Animation | undefined, active = true
    // If the frames do not arrive, the still simply stays.
    img.decode().then(() => {
      if (!active) return
      played.add(place)
      setPhase('moving')
      running = img.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], { duration: frames * frameMs, iterations: times, easing: `steps(${frames})` })
      running.onfinish = () => setPhase('still')
    }).catch(() => active && setPhase('still'))
    return () => { active = false; running?.cancel() }
  }, [loading, place, frames, frameMs, times])

  return (
    <div ref={box} className={cx(s.buddy, className)} role="img" aria-label={label} data-phase={phase}>
      <div className={s.frame}>
        <img className={s.still} src={imageUrl('focus/rest.webp')} alt="" width={303} height={316} draggable={false} />
        {loading && <img ref={strip} className={s.strip} src={imageUrl(`focus/${move}.webp`)} alt="" style={{ width: `${frames * 100}%` }} draggable={false} />}
      </div>
    </div>
  )
}
