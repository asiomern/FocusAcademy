import type { ImageId } from './images'

/** A lesson is a list of blocks. New block types are added here and rendered in ui/LessonBlocks. */
export type Block =
  | { type: 'text'; heading?: string; body: string }
  | { type: 'photo'; image: ImageId; caption?: string }
  | { type: 'compare'; image: ImageId; before: CompareSide; after: CompareSide; caption: string }
  | { type: 'aperture'; caption: string }
  | { type: 'video'; image: ImageId; title: string; src?: string }
  | { type: 'takeaway'; body: string }

export interface CompareSide {
  label: string
  /** CSS filter used to simulate a setting on one source photo. */
  filter?: string
}

export interface Lesson {
  id: string
  title: string
  /** Missing blocks = the lesson is planned but not written yet. */
  blocks?: Block[]
}

export interface Topic { title: string; lessons: Lesson[] }

export interface Chapter {
  id: string
  title: string
  summary: string
  image: ImageId
  topics: Topic[]
}

export interface GuideCategory { id: string; title: string; summary: string; icon: 'dial' | 'menu' | 'modes' | 'settings'; items: string[] }
export interface Spec { label: string; value: string }

export interface Camera {
  id: string; brand: string; name: string; image: ImageId; alt: string
  specs: Spec[]; guides: GuideCategory[]
}
export interface Lens {
  id: string; brand: string; name: string; image: ImageId; alt: string
  specs: Spec[]
  /** Full aperture stops, widest first. */
  stops: number[]
}

export interface Question { id: string; prompt: string; options: string[]; answer: number; explanation: string }
export interface Quiz { id: string; title: string; questions?: Question[] }
export interface Simulator { id: string; title: string; summary: string; ready: boolean }
export interface Mission { id: string; title: string; steps: string[]; image: ImageId }
