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

/** A short line that matches the current ring position: the last note whose `from` was reached. */
export interface RingNote { from: number; text: string }

/** Where to look on a photo, in percent of its box. */
export interface Marker { x: number; y: number; size: number }

interface Hands { title: string; action: string; start: number; notes: RingNote[]; principle: string }
/** Something in the side view of a scene. `need` marks what must come out sharp. */
export interface Target { at: number; label: string; kind: 'person' | 'eye' | 'ear' | 'rock' | 'tree' | 'mountain'; need?: boolean }
/** A side view of a scene, in metres. The camera focuses at `focus`. */
export interface SceneView { focus: number; from: number; to: number; targets: Target[] }

/** A real scene to choose an aperture for. Nothing about the recommended answer is shown before the learner checks. */
export interface Situation {
  image: ImageId; title: string
  /** What is in the photo. */
  seen: string
  question: string
  options: { stop: number; result: string }[]
  best: number
  why: string
  /** What to change when the starting point is not enough. */
  adjust: string
  /** Typical light and a fixed ISO, for the calculated shutter speed. */
  light: number; iso: number
  /** Side view to try after checking. Without it, the demo is about shutter time. */
  view?: SceneView
  goal: string
  how: GuidePart
}

/** A drawn camera screen. `position` is the ring position. */
export interface DisplayView { position: number; shutter: string; iso?: number; warn?: boolean; photo?: ImageId; mark?: 'aperture' | 'shutter' }
/** One marker spotlights a place; several markers are numbered. */
export interface GuideView { label?: string; image?: ImageId; display?: DisplayView; markers?: Marker[]; text: string }
export interface GuidePart { title: string; views: GuideView[] }

/**
 * A full lesson is a list of steps. Every teaching step follows one method:
 * the learner acts, sees the result, gets a short explanation, and only then the principle.
 */
export type Step =
  | { type: 'intro'; title: string; lead: string; outcomes: string[]; caption: string }
  | (Hands & { type: 'explore'; caption: string; goals: { text: string; min?: number; max?: number }[] })
  | (Hands & { type: 'mechanism'; caption: string })
  | (Hands & { /** Here `from` in the notes is the depth of field in centimetres. */ type: 'depth'; caption: string; distances: number[] })
  | { type: 'shutter'; title: string; action: string; start: number; speeds: { parts: number; note: string }[]; principle: string; caption: string }
  | (Omit<Hands, 'notes'> & { type: 'light'; caption: string; scenes: { label: string; light: number; why: string }[]; results: { tooBright: string; verySlow: string; slow: string; fine: string; fast: string } })
  | { type: 'choose'; title: string; action: string; situations: Situation[]; caption: string }
  | { type: 'guide'; title: string; action: string; parts: GuidePart[]; caption: string; sources: { label: string; url: string }[] }
  | { type: 'mission'; title: string; action: string; missionId: string; caption: string }
  | { type: 'quiz'; title: string; quizId: string }

export interface Lesson {
  id: string
  title: string
  /** A full, interactive lesson. */
  steps?: Step[]
  /** A short design sample. A lesson with neither steps nor blocks is planned but not written yet. */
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
  /** In millimetres. */
  focalLength: number
  /** Full aperture stops, widest first. */
  stops: number[]
}

export interface Question { id: string; prompt: string; options: string[]; answer: number; explanation: string
  /** Shows each option as the demo photo at this ring position, instead of text alone. */
  scenes?: number[]
  /** Shown with the question, and again in the summary. */
  visual?: QuestionVisual
  /** What to do with the camera in hand. */
  tip?: string
}
export type QuestionVisual =
  | { type: 'photo'; image: ImageId; marker?: Marker; alt: string }
  | { type: 'blades'; positions: number[] }
  | { type: 'view'; view: SceneView; alt: string }
  | { type: 'display'; display: DisplayView; alt: string }
export interface Quiz { id: string; title: string; questions?: Question[] }
export interface Simulator { id: string; title: string; summary: string; ready: boolean }
export interface Mission { id: string; title: string; sample?: boolean; steps: string[]; image: ImageId }
