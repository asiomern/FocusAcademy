import type { Mission, Quiz, Simulator } from './types'

export const simulators: Simulator[] = [
  { id: 'aperture', title: 'טבעת הצמצם', summary: 'סובבו ובדקו מה קורה לרקע.', ready: true },
  { id: 'shutter', title: 'מהירות תריס', summary: 'להקפיא תנועה או למרוח אותה.', ready: false },
  { id: 'exposure', title: 'משולש החשיפה', summary: 'לאזן צמצם, תריס ו‑ISO.', ready: false },
]

/** Sample questions that show how a quiz looks and behaves. */
export const quizzes: Quiz[] = [
  { id: 'sample', title: 'מבחן לדוגמה', questions: [
    { id: 'q1', prompt: 'איזה ערך צמצם יטשטש את הרקע הכי הרבה?', options: ['f/1.4', 'f/5.6', 'f/11', 'f/16'], answer: 0,
      explanation: 'מספר f קטן הוא פתח רחב. פתח רחב מצמצם את עומק השדה, ולכן הרקע מטושטש יותר.' },
    { id: 'q2', prompt: 'מה קורה כשהתריס נשאר פתוח זמן רב יותר?', options: ['התמונה נעשית כהה יותר', 'נכנס יותר אור, ותנועה עלולה להימרח', 'הרקע נעשה חד יותר', 'אין שינוי'], answer: 1,
      explanation: 'זמן חשיפה ארוך אוסף יותר אור, וכל מה שזז בזמן הזה משאיר סימן בתמונה.' },
    { id: 'q3', prompt: 'מה המחיר העיקרי של ISO גבוה?', options: ['צבעים קרים יותר', 'פחות עומק שדה', 'יותר רעש דיגיטלי', 'פוקוס איטי'], answer: 2,
      explanation: 'ISO גבוה מאפשר לצלם בפחות אור, אבל מוסיף רעש שנראה כמו גרגירים בתמונה.' },
  ] },
  { id: 'aperture-quiz', title: 'צמצם ועומק שדה' },
  { id: 'exposure-quiz', title: 'חשיפה' },
]

export const missions: Mission[] = [
  { id: 'soft-background', title: 'רקע רך', image: 'portrait',
    steps: ['בחרו מצולם שעומד רחוק מהקיר שמאחוריו.', 'כוונו את הצמצם ל‑f/1.4.', 'צלמו שוב ב‑f/8 והשוו בין הרקעים.'] },
  { id: 'night-lights', title: 'אורות בלילה', image: 'trails',
    steps: ['מצאו כביש פעיל ומקום בטוח לעמוד בו.', 'הניחו את המצלמה על משטח יציב.', 'צלמו בזמן חשיפה של כמה שניות.'] },
]
