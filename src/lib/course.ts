import { course } from '../content/course'
import { cameras, lenses } from '../content/equipment'
import type { Chapter, Lesson } from '../content/types'
import { useStore, type AppState } from './store'

export interface LessonRef { chapter: Chapter; lesson: Lesson; key: string; path: string }

export const chapterPath = (chapterId: string) => `/course/${chapterId}`
/** The course with the level of this chapter open. */
export const coursePath = (chapter: Chapter) => `/course?level=${chapter.level}`
const toRef = (chapter: Chapter, lesson: Lesson): LessonRef =>
  ({ chapter, lesson, key: lesson.key ?? `${chapter.id}/${lesson.id}`, path: `${chapterPath(chapter.id)}/${lesson.id}` })

const lessonsOf = (chapter: Chapter) => chapter.topics.flatMap((t) => t.lessons).map((l) => toRef(chapter, l))
export const allLessons = course.flatMap(lessonsOf)
export const findLesson = (chapterId?: string, lessonId?: string) => allLessons.find((r) => r.path === `${chapterPath(chapterId ?? '')}/${lessonId}`) ?? allLessons.find((r) => r.key === `${chapterId}/${lessonId}`)
/** Written, and part of the main path. The deep lesson is opened by choice, not suggested. */
const suggested = (r: LessonRef) => Boolean(r.lesson.steps) && r.lesson.kind !== 'deep'
/** The next written lesson in the same chapter. */
export const nextInChapter = (ref: LessonRef) => allLessons.slice(allLessons.indexOf(ref) + 1).find((r) => r.chapter === ref.chapter && suggested(r))
/** The next lesson on the main path, written or not. */
export const nextOnPath = (ref: LessonRef) => allLessons.slice(allLessons.indexOf(ref) + 1).find((r) => r.lesson.kind !== 'deep')
export const isWritten = (ref?: LessonRef) => Boolean(ref?.lesson.steps || ref?.lesson.blocks)

export function chapterProgress(chapter: Chapter, state: AppState) {
  const refs = lessonsOf(chapter)
  return { done: refs.filter((r) => state.completedLessons.includes(r.key)).length, total: refs.length, ready: refs.some((r) => r.lesson.steps || r.lesson.blocks) }
}

export function useCourseProgress() {
  const state = useStore()
  const done = allLessons.filter((r) => state.completedLessons.includes(r.key)).length
  const last = state.lastLesson && findLesson(state.lastLesson.chapterId, state.lastLesson.lessonId)
  const open = (r: LessonRef) => suggested(r) && !state.completedLessons.includes(r.key)
  // Stay on an unfinished lesson. Otherwise the next written one, then any that was skipped.
  const resume = last && (last.lesson.steps || last.lesson.blocks) && !state.completedLessons.includes(last.key) ? last : undefined
  const following = resume ?? (last ? allLessons.slice(allLessons.indexOf(last) + 1).find(open) : undefined) ?? allLessons.find(open)
  return {
    done, total: allLessons.length, ratio: done / allLessons.length, state,
    next: following ?? last ?? allLessons[0], resuming: Boolean(resume), caughtUp: !following,
  }
}

export function useGear() {
  const { cameraId, lensId } = useStore()
  return {
    camera: cameras.find((c) => c.id === cameraId) ?? cameras[0],
    lens: lenses.find((l) => l.id === lensId) ?? lenses[0],
  }
}
