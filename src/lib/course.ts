import { course } from '../content/course'
import { cameras, lenses } from '../content/equipment'
import type { Chapter, Lesson } from '../content/types'
import { useStore, type AppState } from './store'

export interface LessonRef { chapter: Chapter; lesson: Lesson; key: string; path: string }

export const chapterPath = (chapterId: string) => `/course/${chapterId}`
const toRef = (chapter: Chapter, lesson: Lesson): LessonRef =>
  ({ chapter, lesson, key: `${chapter.id}/${lesson.id}`, path: `${chapterPath(chapter.id)}/${lesson.id}` })

const lessonsOf = (chapter: Chapter) => chapter.topics.flatMap((t) => t.lessons).map((l) => toRef(chapter, l))
export const allLessons = course.flatMap(lessonsOf)
export const findLesson = (chapterId?: string, lessonId?: string) => allLessons.find((r) => r.key === `${chapterId}/${lessonId}`)

export function chapterProgress(chapter: Chapter, state: AppState) {
  const refs = lessonsOf(chapter)
  return { done: refs.filter((r) => state.completedLessons.includes(r.key)).length, total: refs.length }
}

export function useCourseProgress() {
  const state = useStore()
  const done = allLessons.filter((r) => state.completedLessons.includes(r.key)).length
  const last = state.lastLesson && findLesson(state.lastLesson.chapterId, state.lastLesson.lessonId)
  let next = last ?? allLessons[0]
  // The last lesson is finished: move on to the one after it.
  if (last && state.completedLessons.includes(last.key)) next = allLessons[allLessons.indexOf(last) + 1] ?? last
  return { done, total: allLessons.length, ratio: done / allLessons.length, next, started: Boolean(last), state }
}

export function useGear() {
  const { cameraId, lensId } = useStore()
  return {
    camera: cameras.find((c) => c.id === cameraId) ?? cameras[0],
    lens: lenses.find((l) => l.id === lensId) ?? lenses[0],
  }
}
