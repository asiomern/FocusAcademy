import type { Chapter, Lesson } from './types'

const planned = (id: string, title: string): Lesson => ({ id, title })

/** Chapter and lesson names are a proposed outline. Lessons with `blocks` are design samples, not final teaching content. */
export const course: Chapter[] = [
  {
    id: 'basics', title: 'צעדים ראשונים', image: 'photographer',
    summary: 'איך אור הופך לתמונה, ואיך מחזיקים את המצלמה בנוחות.',
    topics: [
      { title: 'מה קורה בתוך המצלמה', lessons: [
        { id: 'light', title: 'אור הופך לתמונה', blocks: [
          { type: 'text', body: 'המצלמה אוספת אור. מעט מדי אור, והתמונה כהה. יותר מדי, והפרטים הבהירים נעלמים. לכמות האור שנאספה קוראים חשיפה.' },
          { type: 'compare', image: 'lights', caption: 'גררו את הקו כדי להשוות. ההבדל בבהירות הוא הדמיה על תמונה אחת.',
            before: { label: 'מעט אור', filter: 'brightness(0.38)' }, after: { label: 'חשיפה מאוזנת' } },
          { type: 'text', heading: 'שלושה דברים קובעים את החשיפה', body: 'הצמצם, מהירות התריס וה‑ISO. לכל אחד מהם יש פרק משלו בהמשך המסלול.' },
          { type: 'video', image: 'photographer', title: 'סרטון: מהאור אל החיישן' },
          { type: 'takeaway', body: 'חשיפה היא כמות האור שהמצלמה אספה לתמונה אחת.' },
        ] },
        planned('sensor', 'החיישן והעדשה'),
      ] },
      { title: 'מתחילים לצלם', lessons: [planned('grip', 'אחיזה יציבה'), planned('first-photo', 'התמונה הראשונה')] },
    ],
  },
  {
    id: 'aperture', title: 'צמצם ועומק שדה', image: 'portrait',
    summary: 'הפתח שבעדשה, והקשר שלו לרקע מטושטש.',
    topics: [
      { title: 'הצמצם', lessons: [
        { id: 'what-is-aperture', title: 'מהו צמצם', blocks: [
          { type: 'text', body: 'הצמצם הוא הפתח שדרכו האור נכנס לעדשה. אפשר לפתוח אותו לרווחה או לסגור אותו כמעט לגמרי.' },
          { type: 'aperture', caption: 'סובבו את הטבעת ושימו לב לרקע. זו הדמיה, לא צילום בעדשה.' },
          { type: 'text', heading: 'מספר קטן, פתח גדול', body: 'זה מבלבל בהתחלה: f/1.4 הוא פתח רחב, ו‑f/16 הוא פתח צר. ככל שהפתח רחב יותר, הרקע מטושטש יותר.' },
          { type: 'takeaway', body: 'רוצים רקע רך? בחרו מספר f קטן.' },
        ] },
        planned('f-numbers', 'לקרוא את סולם ה‑f'),
      ] },
      { title: 'עומק שדה', lessons: [planned('depth', 'מה חד ומה מטושטש'), planned('distance', 'המרחק מהמצולם')] },
    ],
  },
  {
    id: 'shutter', title: 'מהירות תריס ותנועה', image: 'trails',
    summary: 'להקפיא רגע, או לתת לתנועה להשאיר סימן.',
    topics: [
      { title: 'זמן חשיפה', lessons: [planned('shutter-speed', 'מהי מהירות תריס'), planned('freeze', 'להקפיא תנועה')] },
      { title: 'חשיפה ארוכה', lessons: [planned('trails', 'שובלי אור בלילה'), planned('stability', 'יציבות וחצובה')] },
    ],
  },
  {
    id: 'iso', title: 'ISO ותאורה חלשה', image: 'lights',
    summary: 'לצלם כשכמעט אין אור, ולדעת מה זה עולה.',
    topics: [
      { title: 'רגישות', lessons: [planned('what-is-iso', 'מהו ISO'), planned('noise', 'רעש דיגיטלי')] },
      { title: 'איזון', lessons: [planned('triangle', 'משולש החשיפה')] },
    ],
  },
  {
    id: 'focus', title: 'פוקוס', image: 'elder',
    summary: 'לבחור מה יהיה חד, ולתת למצלמה לעקוב אחריו.',
    topics: [
      { title: 'פוקוס אוטומטי', lessons: [planned('af-modes', 'מצבי פוקוס'), planned('eye-af', 'פוקוס על העין')] },
      { title: 'שליטה ידנית', lessons: [planned('manual', 'פוקוס ידני')] },
    ],
  },
  {
    id: 'composition', title: 'קומפוזיציה', image: 'lines',
    summary: 'איפה למקם את הנושא, ומה להשאיר מחוץ לפריים.',
    topics: [
      { title: 'בתוך הפריים', lessons: [planned('thirds', 'כלל השלישים'), planned('leading-lines', 'קווים מובילים')] },
      { title: 'לפשט', lessons: [planned('negative-space', 'מרחב ריק')] },
    ],
  },
  {
    id: 'portrait', title: 'פורטרט ב‑85 מ"מ', image: 'closeup',
    summary: 'אור, מרחק ורקע, עם העדשה שנבנתה לפורטרטים.',
    topics: [
      { title: 'לפני הצילום', lessons: [planned('portrait-light', 'לבחור אור'), planned('portrait-distance', 'מרחק עבודה')] },
      { title: 'הצילום', lessons: [planned('portrait-settings', 'הגדרות פתיחה'), planned('portrait-direct', 'לכוון את המצולם')] },
    ],
  },
]
