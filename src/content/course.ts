import { apertureLesson } from './lessons/aperture'
import { howAPhotoForms, opening, openingOrTime, time } from './lessons/basics'
import { openings } from './openings'
import type { Chapter, Lesson, Level, LevelId } from './types'

/**
 * The whole course: four levels, 18 chapters, 72 lessons. The order here is the order of learning. The order of writing may differ.
 *
 * A lesson with `steps` is ready. One with `blocks` is a design sample. The rest is planned, and always marked as such.
 * `extra` lessons stand beside the 72 and are never counted with them.
 * Ids are saved on learners' devices and sit in their links. They never change. An id that is gone gets a line in `moved`.
 * A cover is found by the same id (content/images). `cover` borrows a picture that already exists.
 */
export const levels: Level[] = [
  { id: 'zero', title: 'מתחילים מאפס', summary: 'בלי שום ידע קודם. מה קורה כשמצלמים?', image: 'photographer' },
  { id: 'basic', title: 'לוקחים שליטה', summary: 'מכוונים את המצלמה לתמונה שרוצים.', image: 'still-life' },
  { id: 'eye', title: 'לומדים לראות אחרת', summary: 'אור, זווית, רקע וצבע.', image: 'closeup' },
  { id: 'field', title: 'יוצאים לצלם', summary: 'מצבים אמיתיים, מהבית ועד הלילה.', image: 'valley' },
]

const planned = (id: string, title: string, cover?: string): Lesson => ({ id, title, cover })
const chapter = (level: LevelId, id: string, title: string, summary: string, lessons: Lesson[], beside?: { title: string; lessons: Lesson[] }): Chapter =>
  ({ id, level, title, summary, topics: [{ title: 'שיעורי הפרק', lessons }, ...(beside ? [beside] : [])] })

export const course: Chapter[] = [
  chapter('zero', 'basics', 'אור, פתח וזמן', 'איך נוצרת תמונה, ושתי הדרכים הראשונות לשלוט באור.', [
    { id: 'how-a-photo-forms', title: 'איך נוצרת תמונה?', kind: 'micro', opening: openings.howAPhotoForms, steps: howAPhotoForms },
    { id: 'opening', title: 'פתח גדול ופתח קטן', kind: 'micro', opening: openings.opening, steps: opening },
    { id: 'time', title: 'זמן קצר וזמן ארוך', kind: 'micro', opening: openings.time, steps: time },
    { id: 'opening-or-time', title: 'צמצם או מהירות תריס?', kind: 'micro', opening: openings.openingOrTime, steps: openingOrTime },
  ]),
  chapter('zero', 'aperture', 'עולם הצמצם', 'המספרים של הצמצם, ומה הם עושים לרקע.', [
    planned('f-numbers', 'מה המספרים שעל העדשה אומרים?'),
    planned('f-compare', 'מספר קטן, פתח גדול'),
    planned('depth-aperture', 'למה הרקע מטושטש?'),
    planned('distance', 'מתקרבים ומתרחקים'),
  ], { title: 'העמקה', lessons: [{ id: 'what-is-aperture', title: 'צמצם ועומק שדה', kind: 'deep', extra: true, opening: openings.aperture, steps: apertureLesson }] }),
  chapter('zero', 'shutter', 'מהירות תריס ותנועה', 'להקפיא רגע, או לתת לתנועה להשאיר סימן.', [
    planned('shutter-speed', 'מה אומר המספר 1/250?'),
    planned('freeze', 'עוצרים את הזמן'),
    planned('trails', 'נותנים לתנועה להימרח'),
    planned('stability', 'למה התמונה שלי לא חדה?'),
  ]),
  chapter('zero', 'iso', 'היכרות עם ISO', 'לצלם כשכמעט אין אור, ולדעת מה זה עולה.', [
    planned('what-is-iso', 'מה עושים כשאין מספיק אור?'),
    planned('iso-compare', 'ISO נמוך וגבוה'),
    planned('noise', 'מאיפה הגיעו הגרגירים?'),
    planned('iso-tradeoff', 'בהירות מול איכות'),
  ]),
  chapter('zero', 'exposure', 'הכול מתחבר', 'צמצם, זמן ו‑ISO עובדים יחד.', [
    planned('what-is-exposure', 'מהי חשיפה?', 'exposure/three-checks'),
    planned('triangle', 'משולש החשיפה'),
    planned('same-exposure', 'אותה בהירות, תוצאה אחרת'),
    planned('what-first', 'מה כדאי לשנות קודם?'),
  ], { title: 'שיעור לדוגמה', lessons: [
    { id: 'light', key: 'basics/light', extra: true, title: 'אור הופך לתמונה', opening: openings.light, blocks: [
      { type: 'text', body: 'המצלמה אוספת אור. מעט מדי אור, והתמונה כהה. יותר מדי, והפרטים הבהירים נעלמים. לכמות האור שנאספה קוראים חשיפה.' },
      { type: 'compare', image: 'lights', caption: 'גררו את הקו כדי להשוות. ההבדל בבהירות הוא הדמיה על איור אחד.',
        before: { label: 'מעט אור', filter: 'brightness(0.38)' }, after: { label: 'חשיפה מאוזנת' } },
      { type: 'text', heading: 'שלושה דברים קובעים את החשיפה', body: 'הצמצם, מהירות התריס וה‑ISO. לכל אחד מהם יש פרק משלו במסלול.' },
      { type: 'video', image: 'still-life', title: 'סרטון: מהאור אל החיישן' },
      { type: 'takeaway', body: 'חשיפה היא כמות האור שהמצלמה אספה לתמונה אחת.' },
    ] },
  ] }),

  chapter('basic', 'in-camera', 'מכירים את המצלמה', 'כפתורים, מסך והגדרות, בלי להסתבך.', [
    planned('whats-where', 'מה נמצא איפה?'),
    planned('camera-says', 'מה המצלמה מנסה להגיד לי?'),
    planned('change-settings', 'איך משנים הגדרות?', 'in-camera/set-iso'),
    planned('get-ready', 'מתכוננים לצילום', 'in-camera/grip'),
  ]),
  chapter('basic', 'modes', 'מצבי הצילום', 'מה המצלמה מחליטה, ומה נשאר בידיים שלנו.', [
    planned('auto-program', 'כשהמצלמה מחליטה: Auto ו‑P'),
    planned('aperture-priority', 'שולטים בצמצם: A', 'in-camera/choose-aperture'),
    planned('shutter-priority', 'שולטים בזמן: S', 'in-camera/choose-shutter'),
    planned('manual-exposure', 'כל ההחלטות אצלנו: M והיכרות עם Auto ISO'),
  ]),
  chapter('basic', 'focus', 'עולם הפוקוס', 'לבחור מה יהיה חד, ולתת למצלמה לעקוב אחריו.', [
    planned('sharpness', 'מה זאת בכלל חדות?'),
    planned('af-s', 'מיקוד בנושא שעומד במקום: AF‑S'),
    planned('af-c', 'מיקוד בנושא שזז: AF‑C', 'focus/af-modes'),
    planned('focus-area', 'בוחרים איפה להתמקד', 'focus/eye-af'),
  ], { title: 'העמקה', lessons: [{ ...planned('manual', 'פוקוס ידני'), kind: 'deep', extra: true }] }),
  chapter('basic', 'lenses', 'מכירים את העדשה', 'מה העדשה רואה, ומה קורה כשאנחנו זזים.', [
    planned('mm-85', 'מה זה 85 מ"מ?'),
    planned('wide-or-narrow', 'עדשה רחבה מול עדשה צרה'),
    planned('move-or-zoom', 'לזוז או לעשות זום?'),
    planned('choose-lens', 'איך בוחרים עדשה?'),
  ]),
  chapter('basic', 'review', 'בודקים ומשפרים את התוצאה', 'להסתכל על תמונה, ולדעת מה לשנות בבאה.', [
    planned('metering', 'האם נכנס מספיק אור?'),
    planned('histogram', 'קוראים את ההיסטוגרמה'),
    planned('white-balance', 'למה התמונה יצאה צהובה?'),
    planned('raw-or-jpeg', 'RAW או JPEG?'),
  ]),

  chapter('eye', 'composition', 'קומפוזיציה', 'איפה למקם את הנושא, ומה להשאיר מחוץ לפריים.', [
    planned('thirds', 'חוק השלישים'),
    planned('leading-lines', 'קווים מובילים'),
    planned('symmetry', 'סימטריה ואיזון'),
    planned('negative-space', 'מסגור ורווח שלילי'),
  ]),
  chapter('eye', 'light', 'האור ככלי יצירתי', 'מאיפה הוא מגיע, כמה הוא רך, ומה הוא מספר.', [
    planned('light-direction', 'מאיפה מגיע האור?', 'portrait/portrait-light'),
    planned('hard-soft', 'אור קשה ואור רך'),
    planned('golden-hour', 'הזמן המושלם לצילום'),
    planned('available-light', 'משתמשים במה שיש'),
  ]),
  chapter('eye', 'viewpoint', 'זווית, עומק ורקע', 'אותו מקום, תמונה אחרת לגמרי.', [
    planned('change-viewpoint', 'משנים את נקודת המבט'),
    planned('layers', 'שלוש שכבות בתמונה'),
    planned('background', 'הרקע הוא חלק מהתמונה'),
    planned('get-closer', 'מתקרבים לדבר החשוב'),
  ]),
  chapter('eye', 'intent', 'צילום עם כוונה', 'לדעת מה התמונה אומרת, עוד לפני שלוחצים.', [
    planned('what-to-show', 'מה רוצים שיראו בתמונה?'),
    planned('color-mood', 'מה הצבעים גורמים לנו להרגיש?'),
    planned('story', 'איך תמונה מספרת סיפור?'),
    planned('why-it-works', 'למה התמונה הזאת עובדת?'),
  ]),

  chapter('field', 'portrait', 'אנשים ומשפחה', 'פורטרטים, קבוצות ורגעים בבית.', [
    planned('one-person', 'פורטרט של אדם אחד', 'portrait/portrait-distance'),
    planned('group', 'זוג או קבוצת אנשים'),
    planned('family', 'ילדים ומשפחה'),
    planned('indoors', 'פורטרט בתוך הבית'),
  ]),
  chapter('field', 'motion', 'צילום תנועה', 'ריצה, ספורט וחיות שלא מחכות.', [
    planned('running-child', 'ילדים בריצה'),
    planned('sport', 'צילום ספורט'),
    planned('animals', 'בעלי חיים בתנועה'),
    planned('panning', 'צילום בתנועת עקיבה'),
  ]),
  chapter('field', 'outdoors', 'טבע, נוף ורחובות', 'מהפרט הקטן ועד האופק.', [
    planned('landscape', 'נוף מהחזית ועד האופק'),
    planned('wildlife', 'טבע ובעלי חיים'),
    planned('details', 'פרטים קטנים מקרוב'),
    planned('street-travel', 'צילום רחוב וטיולים'),
  ]),
  chapter('field', 'low-light', 'כשהאור נעלם', 'לצלם בבית, בלילה ובחושך כמעט מלא.', [
    planned('dim-interior', 'צילום בתוך הבית בתאורה חלשה'),
    planned('night-people', 'צילום אנשים בלילה'),
    planned('light-trails', 'חשיפה ארוכה ושובלי אור'),
    planned('night-landscape', 'צילום נוף לילי'),
  ]),
]

/** Planned lessons whose id is gone, and where their subject is taught now. Only an old link uses this. Nothing is marked as done through it. */
export const moved: Record<string, string> = {
  'aperture/depth': 'aperture/depth-aperture',
  'exposure/three-checks': 'exposure/triangle',
  'in-camera/grip': 'in-camera/get-ready',
  'in-camera/first-photo': 'in-camera/get-ready',
  'in-camera/set-iso': 'in-camera/change-settings',
  'in-camera/choose-aperture': 'modes/aperture-priority',
  'in-camera/choose-shutter': 'modes/shutter-priority',
  'focus/af-modes': 'focus/af-s',
  'focus/eye-af': 'focus/focus-area',
  'portrait/portrait-light': 'light/light-direction',
  'portrait/portrait-distance': 'portrait/one-person',
  'portrait/portrait-settings': 'portrait/one-person',
  'portrait/portrait-direct': 'portrait/one-person',
}
