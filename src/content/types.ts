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
  | (Hands & { type: 'mechanism'; caption: string; /** What the drawing of the light shows, and what it does not. */ light: string })
  | (Hands & { /** Here `from` in the notes is the depth of field in centimetres. */ type: 'depth'; caption: string; distances: number[] })
  | { type: 'shutter'; title: string; action: string; start: number; speeds: { parts: number; note: string }[]; principle: string; caption: string }
  | (Omit<Hands, 'notes'> & { type: 'light'; caption: string; scenes: { label: string; light: number; why: string }[]; results: { tooBright: string; verySlow: string; slow: string; fine: string; fast: string } })
  | { type: 'choose'; title: string; action: string; situations: Situation[]; caption: string }
  | { type: 'guide'; title: string; action: string; parts: GuidePart[]; caption: string; sources: { label: string; url: string }[] }
  | { type: 'mission'; title: string; action: string; missionId: string; caption: string }
  | { type: 'quiz'; title: string; quizId: string }
  | MicroStep

/** Exposure in the beginner lessons: 0 is right, every whole number is one doubling. Openings and times run from 0 to 4, with no numbers on screen. */
export type Tone = 'dark' | 'right' | 'bright'
export type Dial = 'light' | 'opening' | 'time'

/** One idea of a lesson as a picture and a sentence. See lessons/recaps.ts. */
export interface RecapCard { name: string; /** *Stars* mark what to remember. */ text: string; /** One picture, or two side by side. */ visuals: QuestionVisual[] }

/** Building blocks of the short beginner lessons: one idea per step, a question soon after every idea. */
export type MicroStep =
  | { type: 'cap'; title: string; action: string; on: string; off: string; principle: string; caption: string }
  | { type: 'journey'; title: string; action: string; parts: { name: string; text: string }[]; principle: string }
  | { type: 'expose'; title: string; action: string; dials: Dial[]; start: Partial<Record<Dial, number>>; goals: { text: string; tone: Tone; opening?: 'big' | 'small' }[]; notes: Record<Tone, string>; principle: string; caption: string }
  | { type: 'hold'; title: string; action: string; goals: { text: string; tone: Tone }[]; notes: Record<Tone, string>; principle: string; caption: string }
  | { type: 'fix'; title: string; action: string; dials: Dial[]; start: Partial<Record<Dial, number>>; use: Dial; right: string; still: Record<'dark' | 'bright', string>; wrongDial?: string }
  | { /** `right` opens with a short cheer that ends in "!". */ type: 'check'; /** The cards of the lesson before. */ recall?: RecapCard[]; question: string; visual?: QuestionVisual; options: { text: string; picture?: QuestionVisual; why?: string }[]; answer: number; right: string; help?: { visual: QuestionVisual; text: string } }
  | { type: 'match'; recall?: RecapCard[]; title: string; action: string; choices: string[]; items: { text?: string; picture?: QuestionVisual; answer: number; why: string }[]; right: string }
  | { type: 'order'; title: string; action: string; items: string[]; answer: number[]; right: string; wrong: string }
  | { type: 'remember'; message: string; cards: RecapCard[]; next: string }

/** What greets the learner before a lesson: a photo and a few lines that raise a question. No two are built alike. */
export interface Opening {
  image: ImageId
  /** The line that catches the eye. */
  hook: string
  /** Up to three short lines. */
  lines: string[]
  go: string
  /** A short film before the photo. See ui/film. */
  film?: 'light-path'
}

export interface Lesson {
  id: string
  title: string
  opening?: Opening
  /** Borrows the cover of another path, as chapter/lesson. Without it the lesson uses the cover of its own id, if there is one. */
  cover?: string
  /** Stands beside the 72 lessons of the course, and is not counted with them. */
  extra?: boolean
  /** An interactive lesson. */
  steps?: Step[]
  /** micro: a short beginner lesson with one idea. deep: a long lesson that assumes the short ones. */
  kind?: 'micro' | 'deep'
  /** Progress is saved under chapter/lesson. A lesson that moved keeps its old key here, and its old address keeps working. */
  key?: string
  /** A short design sample. A lesson with neither steps nor blocks is planned but not written yet. */
  blocks?: Block[]
}

export interface Topic { title: string; lessons: Lesson[] }

/** Part of the address of an open level. */
export type LevelId = 'zero' | 'basic' | 'eye' | 'field'
export interface Level { id: LevelId; title: string; summary: string; image: ImageId }

export interface Chapter {
  id: string
  level: LevelId
  title: string
  summary: string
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
  /** A picture for each option. */
  pictures?: QuestionVisual[]
  /** Shown with the question, and again in the summary. */
  visual?: QuestionVisual
  /** What to do with the camera in hand. */
  tip?: string
  /** The lesson to go back to after a wrong answer, as chapter/lesson. */
  lesson?: string
}
export type QuestionVisual =
  | { /** The demo photo at a ring position. */ type: 'scene'; position: number; alt: string }
  | { /** The demo photo, darker or brighter. */ type: 'exposed'; level: number }
  | { type: 'opening'; size: number }
  | { type: 'time'; length: number }
  | { type: 'journey'; part?: number; cap?: boolean }
  | { type: 'photo'; image: ImageId; marker?: Marker; alt: string }
  | { type: 'blades'; positions: number[] }
  | { type: 'view'; view: SceneView; alt: string }
  | { type: 'display'; display: DisplayView; alt: string }
export interface Quiz { id: string; title: string; image: ImageId; questions?: Question[]
  /** A soft gate: advice after the quiz, never a lock. */
  gate?: { pass: number; ready: string; notYet: string }
}
export interface Simulator { id: string; title: string; summary: string; ready: boolean }
export interface Mission { id: string; title: string; sample?: boolean; steps: string[]; image: ImageId }
