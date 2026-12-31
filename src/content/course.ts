import { apertureLesson } from './lessons/aperture'
import { howAPhotoForms, opening, openingOrTime, time } from './lessons/basics'
import { cover } from './images'
import { openings } from './openings'
import type { Chapter, Lesson, Level } from './types'

const planned = (id: string, title: string): Lesson => ({ id, title })

/** Only `zero` is being written now. A level without chapters is not shown. */
export const levels: Level[] = [
  { id: 'zero', title: 'מתחילים מאפס', summary: 'בלי שום ידע קודם. מושג אחד בכל פעם, בשיעורים קצרים.', image: 'photographer' },
  { id: 'basic', title: 'בעלי ידע בסיסי', summary: 'אחרי שמבינים אור, פתח וזמן.', image: 'closeup' },
  { id: 'advanced', title: 'מתקדמים', summary: '', image: 'lines' },
]

/** A lesson with `steps` is ready. One with `blocks` is a design sample. The rest is a planned outline. */
export const course: Chapter[] = [
  {
    id: 'basics', level: 'zero', title: 'אור, פתח וזמן', image: cover('basics'),
    summary: 'איך נוצרת תמונה, ושתי הדרכים הראשונות לשלוט באור.',
    topics: [
      { title: 'מתחילים כאן', lessons: [
        { id: 'how-a-photo-forms', title: 'איך נוצרת תמונה?', kind: 'micro', opening: openings.howAPhotoForms, steps: howAPhotoForms },
        { id: 'opening', title: 'פתח גדול ופתח קטן', kind: 'micro', opening: openings.opening, steps: opening },
        { id: 'time', title: 'זמן קצר וזמן ארוך', kind: 'micro', opening: openings.time, steps: time },
        { id: 'opening-or-time', title: 'צמצם או מהירות תריס?', kind: 'micro', opening: openings.openingOrTime, steps: openingOrTime },
      ] },
    ],
  },
  {
    id: 'aperture', level: 'zero', title: 'צמצם ועומק שדה', image: cover('aperture'),
    summary: 'המספרים של הצמצם, ומה הם עושים לרקע.',
    topics: [
      { title: 'המספרים של הצמצם', lessons: [planned('f-numbers', 'מה אומר המספר שעל העדשה?'), planned('f-compare', 'מספר קטן מול מספר גדול')] },
      { title: 'מה חד ומה מטושטש', lessons: [planned('depth', 'אזור החדות'), planned('distance', 'המרחק מהמצולם'), planned('depth-aperture', 'הצמצם והרקע')] },
      { title: 'העמקה', lessons: [{ id: 'what-is-aperture', title: 'צמצם ועומק שדה', kind: 'deep', opening: openings.aperture, steps: apertureLesson }] },
    ],
  },
  {
    id: 'shutter', level: 'zero', title: 'מהירות תריס ותנועה', image: cover('shutter'),
    summary: 'להקפיא רגע, או לתת לתנועה להשאיר סימן.',
    topics: [
      { title: 'המספרים של הזמן', lessons: [planned('shutter-speed', 'לקרוא חלקי שנייה')] },
      { title: 'תנועה', lessons: [planned('freeze', 'להקפיא תנועה'), planned('trails', 'למרוח תנועה בכוונה'), planned('stability', 'כשהידיים זזות')] },
    ],
  },
  {
    id: 'iso', level: 'zero', title: 'ISO', image: cover('iso'),
    summary: 'לצלם כשכמעט אין אור, ולדעת מה זה עולה.',
    topics: [{ title: 'הדרך השלישית', lessons: [planned('what-is-iso', 'מה עושה ISO'), planned('noise', 'המחיר: גרגירים בתמונה')] }],
  },
  {
    id: 'exposure', level: 'zero', title: 'משולש החשיפה', image: cover('exposure'),
    summary: 'שלושת המושגים עובדים יחד.',
    topics: [
      { title: 'לפני שמחברים', lessons: [planned('three-checks', 'בודקים כל מושג בנפרד')] },
      { title: 'מחברים', lessons: [
        planned('triangle', 'משולש החשיפה'),
        { id: 'light', key: 'basics/light', title: 'אור הופך לתמונה', opening: openings.light, blocks: [
          { type: 'text', body: 'המצלמה אוספת אור. מעט מדי אור, והתמונה כהה. יותר מדי, והפרטים הבהירים נעלמים. לכמות האור שנאספה קוראים חשיפה.' },
          { type: 'compare', image: 'lights', caption: 'גררו את הקו כדי להשוות. ההבדל בבהירות הוא הדמיה על איור אחד.',
            before: { label: 'מעט אור', filter: 'brightness(0.38)' }, after: { label: 'חשיפה מאוזנת' } },
          { type: 'text', heading: 'שלושה דברים קובעים את החשיפה', body: 'הצמצם, מהירות התריס וה‑ISO. לכל אחד מהם יש פרק משלו במסלול.' },
          { type: 'video', image: 'still-life', title: 'סרטון: מהאור אל החיישן' },
          { type: 'takeaway', body: 'חשיפה היא כמות האור שהמצלמה אספה לתמונה אחת.' },
        ] },
      ] },
    ],
  },
  {
    id: 'in-camera', level: 'zero', title: 'עכשיו במצלמה', image: cover('in-camera'),
    summary: 'לקחת את המצלמה ליד, וליישם את מה שהבנתם.',
    topics: [
      { title: 'מתחילים לצלם', lessons: [planned('grip', 'אחיזה יציבה'), planned('first-photo', 'התמונה הראשונה')] },
      { title: 'שולטים בהגדרות', lessons: [planned('choose-aperture', 'בוחרים צמצם במצלמה'), planned('choose-shutter', 'בוחרים מהירות תריס'), planned('set-iso', 'קובעים ISO')] },
    ],
  },
  {
    id: 'focus', level: 'basic', title: 'פוקוס', image: cover('focus'),
    summary: 'לבחור מה יהיה חד, ולתת למצלמה לעקוב אחריו.',
    topics: [
      { title: 'פוקוס אוטומטי', lessons: [planned('af-modes', 'מצבי פוקוס'), planned('eye-af', 'פוקוס על העין')] },
      { title: 'שליטה ידנית', lessons: [planned('manual', 'פוקוס ידני')] },
    ],
  },
  {
    id: 'composition', level: 'basic', title: 'קומפוזיציה', image: cover('composition'),
    summary: 'איפה למקם את הנושא, ומה להשאיר מחוץ לפריים.',
    topics: [
      { title: 'בתוך הפריים', lessons: [planned('thirds', 'כלל השלישים'), planned('leading-lines', 'קווים מובילים')] },
      { title: 'לפשט', lessons: [planned('negative-space', 'מרחב ריק')] },
    ],
  },
  {
    id: 'portrait', level: 'basic', title: 'פורטרט ב‑85 מ"מ', image: cover('portrait'),
    summary: 'אור, מרחק ורקע, עם העדשה שנבנתה לפורטרטים.',
    topics: [
      { title: 'לפני הצילום', lessons: [planned('portrait-light', 'לבחור אור'), planned('portrait-distance', 'מרחק עבודה')] },
      { title: 'הצילום', lessons: [planned('portrait-settings', 'הגדרות פתיחה'), planned('portrait-direct', 'לכוון את המצולם')] },
    ],
  },
]
