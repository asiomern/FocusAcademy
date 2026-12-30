import { useEffect } from 'react'
import { images, type ImageId } from '../content/images'
import { quizzes, missions } from '../content/practice'
import { imageUrl, srcSet } from '../ui/Photo'

type Connection = { saveData?: boolean; effectiveType?: string }
const connection = () => (navigator as Navigator & { connection?: Connection }).connection
/** Data saver, or a connection too slow for anything that was not asked for. */
export const saveData = () => Boolean(connection()?.saveData || connection()?.effectiveType?.includes('2g'))

const asked = new Set<string>()
function fetchImage(key: string, set: (img: HTMLImageElement) => void) {
  if (asked.has(key)) return
  asked.add(key)
  const img = new Image()
  img.fetchPriority = 'low'
  img.onerror = () => asked.delete(key)
  set(img)
}
const photo = (id: ImageId, sizes: string) => fetchImage(id, (img) => { img.sizes = sizes; img.srcset = srcSet(id) })
/** The lion in its two layers, and the small copy used in the drawings. */
const scene = () => {
  const suffix = window.matchMedia('(max-width: 55.99rem)').matches ? '-phone' : ''
  for (const file of [`hero-back${suffix}`, `hero-subject${suffix}`, 'hero-640']) fetchImage(file, (img) => { img.src = imageUrl(`${file}.webp`) })
}

/** Photo ids anywhere inside a piece of content, in order. */
function photosIn(content: unknown, found: ImageId[] = []) {
  if (Array.isArray(content)) content.forEach((x) => photosIn(x, found))
  else if (content && typeof content === 'object') for (const [key, value] of Object.entries(content)) {
    if ((key === 'image' || key === 'photo') && typeof value === 'string' && value in images) found.push(value as ImageId)
    else if (key === 'quizId') photosIn(quizzes.find((q) => q.id === value)?.questions, found)
    else if (key === 'missionId') photosIn(missions.find((m) => m.id === value), found)
    else photosIn(value, found)
  }
  return found
}

/** Quietly fetches what the next step needs, once the current one has settled. Only the first two photos, never the whole lesson. */
export function usePreload(next: unknown, sizes = '(min-width: 56rem) 40rem, 100vw') {
  useEffect(() => {
    if (!next || saveData()) return
    const timer = setTimeout(() => { scene(); [...new Set(photosIn(next))].slice(0, 2).forEach((id) => photo(id, sizes)) }, 900)
    return () => clearTimeout(timer)
  }, [next, sizes])
}
