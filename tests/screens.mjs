/** The addresses every layout check goes through. A new written lesson gets one line in `written`. */
export const written = { 'basics/how-a-photo-forms': 6, 'basics/opening': 6, 'basics/time': 6, 'basics/opening-or-time': 8, 'aperture/what-is-aperture': 10, 'exposure/light': 1 }
export const levels = ['zero', 'basic', 'eye', 'field']
export const chapters = ['basics', 'aperture', 'shutter', 'iso', 'exposure', 'in-camera', 'modes', 'focus', 'lenses', 'review', 'composition', 'light', 'viewpoint', 'intent', 'portrait', 'motion', 'outdoors', 'low-light']
export const screens = ['', 'course', ...levels.map((l) => 'course?level=' + l), 'camera', 'practice', 'practice/simulators', 'practice/simulators/aperture', 'practice/quizzes', 'practice/quiz/sample', 'practice/quiz/aperture-quiz', 'practice/quiz/basics-quiz', 'practice/missions', 'me', 'me/credits', 'nowhere',
  // A planned lesson with a cover, one with a borrowed cover and one without
  'course/iso/noise', 'course/iso/iso-compare', 'course/modes/aperture-priority', 'course/modes/manual-exposure',
  ...chapters.map((c) => 'course/' + c),
  ...Object.entries(written).flatMap(([l, n]) => ['course/' + l, ...Array.from({ length: n }, (_, i) => `course/${l}?step=${i + 1}`)])]
