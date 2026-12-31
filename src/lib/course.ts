import { course, levels, moved } from '../content/course'
import { cameras, lenses } from '../content/equipment'
import { cover, type ImageId } from '../content/images'
import type { Chapter, Lesson, Level } from '../content/types'
import { useStore, type AppState } from './store'

export interface LessonRef { chapter: Chapter; lesson: Lesson; key: string; path: string }

export const chapterPath = (chapterId: string) => `/course/${chapterId}`
/** The course with the level of this chapter open. */
export const coursePath = (chapter: Chapter) => `/course?level=${chapter.level}`
const toRef = (chapter: Chapter, lesson: Lesson): LessonRef =>
  ({ chapter, lesson, key: lesson.key ?? `${chapter.id}/${lesson.id}`, path: `${chapterPath(chapter.id)}/${lesson.id}` })

const lessonsOf = (chapter: Chapter) => chapter.topics.flatMap((t) => t.lessons).map((l) => toRef(chapter, l))
export const allLessons = course.flatMap(lessonsOf)
const at = (path: string) => allLessons.find((r) => r.path === `/course/${path}`) ?? allLessons.find((r) => r.key === path)
/** Also understands the old address of a lesson that moved. */
export const findLesson = (chapterId?: string, lessonId?: string) => at(`${chapterId}/${lessonId}`)
export const findMoved = (chapterId?: string, lessonId?: string) => { const to = moved[`${chapterId}/${lessonId}`]; return to ? at(to) : undefined }

/** One of the 72. The others stand beside the course. */
const counted = (r: LessonRef) => !r.lesson.extra
export const isWritten = (ref?: LessonRef) => Boolean(ref?.lesson.steps || ref?.lesson.blocks)
/**
 * Lessons are not always written in the order they are learned. Only an unbroken run from the start is suggested as the next lesson,
 * so nobody is sent to a lesson that leans on one that is not here yet. A lesson that is ready ahead of its turn can still be opened.
 */
const path = allLessons.filter(counted)
const gap = path.findIndex((r) => !r.lesson.steps)
const inTurn = new Set(gap < 0 ? path : path.slice(0, gap))
/** Ready, but beside the path or ahead of its turn. */
const offPath = allLessons.filter((r) => r.lesson.steps && !inTurn.has(r))
/** The next lesson in the same chapter that is ready in its turn. */
export const nextInChapter = (ref: LessonRef) => allLessons.slice(allLessons.indexOf(ref) + 1).find((r) => r.chapter === ref.chapter && inTurn.has(r))
/** The next lesson on the main path, written or not. */
export const nextOnPath = (ref: LessonRef) => allLessons.slice(allLessons.indexOf(ref) + 1).find(counted)

/** Where the learner stands in a group of lessons. Finished, ready to learn, and planned are three different things. */
export interface Progress {
  /** Finished, out of the counted lessons. */
  done: number
  /** Counted lessons that can be learned today. */
  ready: number
  /** Counted lessons in the full plan. */
  total: number
  /** Lessons beside the count: how many can be opened, and which were finished. */
  extraReady: number; extraDone: LessonRef[]
}
function progressOf(refs: LessonRef[], { completedLessons }: AppState): Progress {
  const done = (r: LessonRef) => completedLessons.includes(r.key)
  const main = refs.filter(counted), extra = refs.filter((r) => !counted(r))
  return { done: main.filter(done).length, ready: main.filter(isWritten).length, total: main.length, extraReady: extra.filter(isWritten).length, extraDone: extra.filter(done) }
}
export const chapterProgress = (chapter: Chapter, state: AppState) => progressOf(lessonsOf(chapter), state)
export const levelProgress = (level: Level, state: AppState) => progressOf(allLessons.filter((r) => r.chapter.level === level.id), state)
export const courseProgress = (state: AppState) => progressOf(allLessons, state)

export const levelOf = (chapter: Chapter) => levels.find((l) => l.id === chapter.level)!
/** 1 to 4. */
export const levelNumber = (level: Level) => levels.indexOf(level) + 1
export const chapterCover = (chapter: Chapter) => cover(chapter.id)
/** For places that need a picture of any kind. */
export const chapterPicture = (chapter: Chapter): ImageId => cover(chapter.id) ?? levelOf(chapter).image
/** Its own cover wins as soon as it exists, and a borrowed one stands in until then. */
export const lessonCover = ({ chapter, lesson }: Pick<LessonRef, 'chapter' | 'lesson'>) => cover(`${chapter.id}/${lesson.id}`) ?? (lesson.cover ? cover(lesson.cover) : undefined)

export function useCourseProgress() {
  const state = useStore()
  const all = courseProgress(state)
  const last = state.lastLesson && findLesson(state.lastLesson.chapterId, state.lastLesson.lessonId)
  const open = (r: LessonRef) => !state.completedLessons.includes(r.key)
  // Stay on an unfinished lesson. Otherwise the next one in turn, then any that was skipped, then what is ready beside the path.
  const resume = last && isWritten(last) && open(last) ? last : undefined
  const turn = [...inTurn]
  const inOrder = resume ?? (last ? allLessons.slice(allLessons.indexOf(last) + 1).find((r) => inTurn.has(r) && open(r)) : undefined) ?? turn.find(open)
  const beside = inOrder ? undefined : offPath.find(open)
  const next = inOrder ?? beside ?? last ?? allLessons[0]
  return {
    /** Every lesson that was finished, also beside the count. It never goes down when the course grows. */
    done: all.done + all.extraDone.length,
    all, state, next, level: levelOf(next.chapter), resuming: Boolean(resume), beside: Boolean(beside), caughtUp: !inOrder && !beside,
  }
}

export function useGear() {
  const { cameraId, lensId } = useStore()
  return {
    camera: cameras.find((c) => c.id === cameraId) ?? cameras[0],
    lens: lenses.find((l) => l.id === lensId) ?? lenses[0],
  }
}
