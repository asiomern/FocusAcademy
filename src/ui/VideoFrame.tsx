import type { ImageId } from '../content/images'
import { Photo, largest } from './Photo'
import { SoonTag } from './SoonTag'
import s from './VideoFrame.module.css'

/** Plays a video when there is one. Until then it shows a clearly marked placeholder, without a fake play button. */
export function VideoFrame({ image, title, src }: { image: ImageId; title: string; src?: string }) {
  if (src) return <video className={s.frame} controls playsInline preload="none" poster={largest(image)} src={src} aria-label={title} />
  return (
    <div className={s.frame}>
      <Photo image={image} sizes="(min-width: 60rem) 48rem, 100vw" className={s.poster} />
      <div className={s.caption}><p>{title}</p><SoonTag /></div>
    </div>
  )
}
