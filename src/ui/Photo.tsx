import type { CSSProperties } from 'react'
import { images, type ImageId } from '../content/images'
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

/** Fills its box and keeps the photo's subject in frame. */
export function Photo({ image, alt = '', sizes = '100vw', ratio, eager, className, style }: Props) {
  return (
    <img
      className={cx(s.photo, className)} src={largest(image)} srcSet={srcSet(image)} sizes={sizes} alt={alt}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} draggable={false}
      style={{ aspectRatio: ratio, objectPosition: images[image].focus, ...style }}
    />
  )
}
