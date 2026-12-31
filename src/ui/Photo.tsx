import { useEffect, useState, type CSSProperties } from 'react'
import { images, type ImageId } from '../content/images'
import { previews } from '../content/previews'
import { cx } from './cx'
import s from './Photo.module.css'

interface Props {
  image: ImageId
  /** Empty for decorative photos that sit next to their own title. */
  alt?: string
  sizes?: string
  ratio?: string
  eager?: boolean
  className?: string
  style?: CSSProperties
}

/** Resolves a file in public/images under whatever path the site is served from. */
export const imageUrl = (file: string) => `${import.meta.env.BASE_URL}images/${file}`
export const srcSet = (id: ImageId) => images[id].widths.map((w) => `${imageUrl(`${id}-${w}.webp`)} ${w}w`).join(', ')
export const largest = (id: ImageId) => imageUrl(`${id}-${images[id].widths.at(-1)}.webp`)

/** Drawn over the blurred preview when a photo did not arrive. */
const MISSING = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#f1eeea" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="11.2" fill="#121314" fill-opacity=".7" stroke="none"/><path d="m7 7 10 10M10.5 8H16a1 1 0 0 1 1 1v5.5M15.5 16H8a1 1 0 0 1-1-1V9"/></svg>')}`

/**
 * Fills its box and keeps the photo's subject in frame. A tiny blurred preview holds the place until the photo is ready.
 * If the photo fails, the small file is tried once. After that the preview stays, and the photo is tried again when the connection is back.
 */
export function Photo({ image, alt = '', sizes = '100vw', ratio, eager, className, style }: Props) {
  const [state, setState] = useState({ image, ready: false, misses: 0 })
  const { ready, misses } = state.image === image ? state : { ready: false, misses: 0 }
  const failed = misses > 1
  useEffect(() => {
    if (!misses) return
    const again = () => setState({ image, ready: false, misses: 0 })
    window.addEventListener('online', again)
    return () => window.removeEventListener('online', again)
  }, [image, misses])
  const position = images[image].focus
  return (
    <img key={failed ? 'missing' : 'photo'}
      className={cx(s.photo, failed && s.failed, className)} alt={alt} draggable={false}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" sizes={misses ? undefined : sizes}
      srcSet={misses ? undefined : srcSet(image)} src={failed ? MISSING : misses ? imageUrl(`${image}-${images[image].widths[0]}.webp`) : largest(image)}
      onLoad={() => { if (!failed) setState({ image, ready: true, misses }) }} onError={() => setState({ image, ready: false, misses: misses + 1 })}
      style={{ aspectRatio: ratio, objectPosition: failed ? 'center' : position, ...(!ready && { backgroundImage: `url("${previews[image]}")`, backgroundPosition: position }), ...style }}
    />
  )
}
