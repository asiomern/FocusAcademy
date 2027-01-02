/**
 * Everything Focus can do, in one place. No screen holds rules of its own: a screen only says what happened (an event) and where he stands (a place).
 *
 * To add an animation:
 *   1. save it as mascot-animations/webp/<id>.webp and run `python tools/pack-mascot.py <id>`
 *   2. add an act here with the event it answers
 * A new event is one word in `EventId`, and one `<Focus cue="...">` in the screen where it happens.
 */

/** Something that happened in the app. `idle` and `waiting` come from the director's own clocks. */
export type EventId =
  | 'meet' | 'home' | 'opening' | 'goal' | 'goals' | 'right' | 'wrong' | 'waiting' | 'idle' | 'quiz' | 'score'
  | 'shoot' | 'recap' | 'lesson-done' | 'left' | 'achievement' | 'loading'
/** What belongs to opening a screen. It is played on every visit. All the rest are reactions, and need something that has just happened. */
export const ON_ENTRY = new Set<EventId>(['meet', 'home', 'opening', 'shoot', 'recap', 'left', 'loading'])
/** Where he stands. Only one place is alive at a time: the one with the highest `rank`, and among equals the newest. */
export type PlaceId = 'meet' | 'home' | 'opening' | 'step' | 'feedback' | 'score' | 'missions' | 'end' | 'chapter'

/** What is known when an event happens. Conditions and wordings may use it. */
export interface Facts {
  /** Back after a break, by the same clock as the greeting. */
  returning?: boolean
  /** Correct answers in a row, each on the first try. */
  run?: number
  /** Wrong tries on this question. */
  misses?: number
  /** Share of a quiz that was answered correctly, and whether it is enough to go on. */
  score?: number; passed?: boolean
  /** Every lesson of the whole course is done. */
  course?: boolean
  /** The lesson that was left had been finished. */
  ended?: boolean
}

export interface Act {
  /** The clip in public/mascot. The same clip may serve several acts. */
  clip: string
  /** reaction: answers an event, plays once. gesture: a small move while resting. base: the resting state itself. */
  kind: 'reaction' | 'gesture' | 'base'
  on?: EventId
  /** When several acts fit an event, the highest wins. A reaction always wins over a gesture. */
  priority: number
  when?: (facts: Facts) => boolean
  /** Short lines, taken in turn so the same one does not come back at once. In a feedback panel the line opens the explanation. */
  lines?: string[]
  /** How long the bubble stays, in ms. */
  speakMs?: number
  /** At most once until the app is opened again, for news that is told once. Then the next act that fits takes its place. Not played when the first word was used, and playing uses them all. */
  once?: string[]
  /** Least time between two plays, in ms. */
  rest?: number
  /** The event that follows when the clip ends. Otherwise he goes back to resting. */
  then?: EventId
  /** Kept when the learner asked to see less of him. */
  major?: boolean
  /** Gestures only: how often it is picked, against the others. */
  weight?: number
}

export const SPEAK_MS = 4200

export const acts = {
  idle: { clip: 'idle', kind: 'base', priority: 0 },
  blink: { clip: 'blink', kind: 'gesture', priority: 0 },
  look: { clip: 'look', kind: 'gesture', priority: 1, weight: 3 },
  tilt: { clip: 'tilt', kind: 'gesture', priority: 1, weight: 3 },
  smile: { clip: 'smile', kind: 'gesture', priority: 1, weight: 3 },
  lens: { clip: 'lens', kind: 'gesture', priority: 1, weight: 2 },
  flash: { clip: 'flash', kind: 'gesture', priority: 1, weight: 1 },

  welcome: { clip: 'welcome', kind: 'reaction', on: 'home', priority: 10, major: true, lines: ['מה מצלמים היום?', 'טוב לראות אותך!', 'בדיוק ניקיתי את העדשה.'] },
  meet: { clip: 'welcome', kind: 'reaction', on: 'meet', priority: 10, major: true, lines: ['אני פוקוס!'] },
  return: { clip: 'return', kind: 'reaction', on: 'home', priority: 20, once: ['return'], major: true, when: (f) => Boolean(f.returning), lines: ['התגעגעתי!', 'שמרתי לך מקום.'] },
  lesson_start: { clip: 'lesson_start', kind: 'reaction', on: 'opening', priority: 10, major: true, lines: ['לומדים משהו חדש!', 'אני כבר סקרן.', 'יש לי כאן סיפור טוב.'] },

  goal: { clip: 'smile', kind: 'reaction', on: 'goal', priority: 10 },
  // Points at the principle: the panel is what he says.
  tip: { clip: 'tip', kind: 'reaction', on: 'goals', priority: 10 },
  thinking: { clip: 'thinking', kind: 'reaction', on: 'waiting', priority: 5, rest: 60_000, lines: ['לוקחים את הזמן.', 'אין שום לחץ.', 'גם אני חושב.'] },
  yawn: { clip: 'yawn', kind: 'reaction', on: 'idle', priority: 5, rest: 300_000, lines: ['עדיין איתי?', 'אני כאן, בלי לחץ.'] },

  recap: { clip: 'tip', kind: 'reaction', on: 'recap', priority: 10, lines: ['זה כבר אצלנו.', 'שווה לקחת מכאן.'] },

  // The explanation itself opens with a cheer or a gentle word, so the plain reactions add nothing. In a panel a line becomes its first words.
  correct: { clip: 'correct', kind: 'reaction', on: 'right', priority: 10 },
  streak: { clip: 'streak', kind: 'reaction', on: 'right', priority: 20, major: true, when: (f) => Boolean(f.run && f.run % 3 === 0), lines: ['{run} ברצף, מהניסיון הראשון!'] },
  incorrect: { clip: 'incorrect', kind: 'reaction', on: 'wrong', priority: 10 },
  struggle: { clip: 'struggle', kind: 'reaction', on: 'wrong', priority: 20, major: true, when: (f) => (f.misses ?? 0) > 1, lines: ['לאט לאט, אנחנו בדרך.', 'שווה להתעכב על זה. אני כאן.'] },

  review: { clip: 'review', kind: 'reaction', on: 'quiz', priority: 10, major: true, then: 'score', lines: ['בואו נראה איך הלך...'] },
  outstanding: { clip: 'outstanding', kind: 'reaction', on: 'score', priority: 20, major: true, when: (f) => f.score === 1, lines: ['הכול נכון. וואו!', 'ציון מושלם!'] },
  passed: { clip: 'correct', kind: 'reaction', on: 'score', priority: 10, major: true, when: (f) => Boolean(f.passed), lines: ['יפה! זה יושב טוב.'] },
  again: { clip: 'struggle', kind: 'reaction', on: 'score', priority: 5, major: true, lines: ['עוד סיבוב קטן, וזה יושב.'] },

  practice: { clip: 'practice', kind: 'reaction', on: 'shoot', priority: 10, lines: ['יוצאים לצלם?', 'התור של המצלמה!'] },
  lesson_finish: { clip: 'lesson_finish', kind: 'reaction', on: 'lesson-done', priority: 10, major: true, lines: ['עשינו את זה ביחד!', 'הגביע הזה שלך.', 'איזו עבודה יפה!'] },
  course_finish: { clip: 'course_finish', kind: 'reaction', on: 'lesson-done', priority: 20, major: true, when: (f) => Boolean(f.course), lines: ['איזה מסע עברנו!'] },
  exit: { clip: 'exit', kind: 'reaction', on: 'left', priority: 10, lines: ['שמרתי לך את המקום.', 'נמשיך כשנוח לך.'] },
  exit_done: { clip: 'exit', kind: 'reaction', on: 'left', priority: 20, when: (f) => Boolean(f.ended), lines: ['נתראה בשיעור הבא!'] },

  // Ready, and waiting for abilities the app does not have yet. Nothing sends these events.
  achievement: { clip: 'achievement', kind: 'reaction', on: 'achievement', priority: 30, major: true, lines: ['הישג חדש נפתח!'] },
  loading: { clip: 'loading', kind: 'reaction', on: 'loading', priority: 5, lines: ['רק עוד רגע...'] },
} satisfies Record<string, Act>
export type ActId = keyof typeof acts

export interface Place {
  rank: number
  /** Width in rem. The box is square. Focus.module.css makes it a little smaller on narrow or short phones. */
  size: number
  /** Where the bubble is. `none`: the panel he stands in is his bubble. */
  bubble: 'above' | 'side' | 'none'
  /** Small moves between reactions. Without them he stands still and only blinks. */
  gestures: boolean
  /** Kept when the learner asked to see less of him. In a feedback panel that depends on the act. */
  major: boolean
}
export const places: Record<PlaceId, Place> = {
  meet: { rank: 1, size: 7, bubble: 'above', gestures: true, major: true },
  home: { rank: 1, size: 9, bubble: 'above', gestures: true, major: true },
  opening: { rank: 1, size: 8.5, bubble: 'above', gestures: true, major: true },
  step: { rank: 1, size: 4.25, bubble: 'side', gestures: true, major: false },
  feedback: { rank: 2, size: 5.5, bubble: 'none', gestures: false, major: false },
  score: { rank: 2, size: 7, bubble: 'above', gestures: true, major: true },
  missions: { rank: 1, size: 6.5, bubble: 'above', gestures: true, major: false },
  end: { rank: 1, size: 8, bubble: 'above', gestures: true, major: true },
  chapter: { rank: 1, size: 6, bubble: 'above', gestures: false, major: false },
}

/** Clocks, in ms. Pairs are ranges: a random moment inside them, so nothing feels mechanical. */
export const timing = {
  blink: [3500, 8500] as const,
  gesture: [16_000, 34_000] as const,
  /** On a question: quiet thinking time before he keeps the learner company. */
  waiting: 18_000,
  idle: 100_000,
  fade: 240,
  /** A reaction whose clip is not here by then shows its still frame instead. */
  patience: 900,
}
