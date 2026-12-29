import type { Camera, Lens } from './types'

/** To support more gear, add an entry here. Screens read whatever the profile points to. */
export const cameras: Camera[] = [
  {
    id: 'sony-a7iii', brand: 'Sony', name: 'A7 III', image: 'camera', alt: 'גוף מצלמת Sony A7 III מלפנים, עם טבעת נחושת סביב תושבת העדשה',
    specs: [
      { label: 'חיישן', value: 'פול פריים' },
      { label: 'רזולוציה', value: '24.2 מגה־פיקסל' },
      { label: 'צילום רציף', value: 'עד 10 תמונות בשנייה' },
      { label: 'ייצוב בגוף', value: '5 צירים' },
    ],
    guides: [
      { id: 'buttons', title: 'כפתורים וחוגות', summary: 'מה עושה כל כפתור על הגוף', icon: 'dial',
        items: ['חוגת המצבים', 'חוגת פיצוי חשיפה', 'חוגה קדמית וחוגה אחורית', 'ג׳ויסטיק הפוקוס', 'כפתור AF‑ON', 'כפתור Fn', 'כפתורים מותאמים C1 עד C4'] },
      { id: 'modes', title: 'מצבי צילום', summary: 'מאוטומטי ועד ידני', icon: 'modes',
        items: ['אוטומטי', 'P, תוכנית', 'A, עדיפות צמצם', 'S, עדיפות תריס', 'M, ידני', 'וידאו ו‑S&Q', 'זיכרונות 1 ו‑2'] },
      { id: 'menus', title: 'תפריטים', summary: 'איפה נמצאת כל הגדרה', icon: 'menu',
        items: ['Camera Settings 1', 'Camera Settings 2', 'Network', 'Playback', 'Setup', 'My Menu'] },
      { id: 'settings', title: 'הגדרות מומלצות', summary: 'נקודת פתיחה למצלמה חדשה', icon: 'settings',
        items: ['פורמט קובץ', 'פוקוס על העין', 'תצוגת עינית ומסך', 'התאמת כפתורים', 'גיבוי לשני כרטיסים'] },
    ],
  },
]

export const lenses: Lens[] = [
  {
    id: 'sony-fe-85-14-gm', brand: 'Sony', name: 'FE 85mm f/1.4 GM', image: 'lens', alt: 'עדשת Sony FE 85mm f/1.4 GM עומדת על רקע שחור',
    specs: [
      { label: 'אורך מוקד', value: '85 מ"מ קבוע' },
      { label: 'טווח צמצם', value: 'f/1.4 עד f/16' },
      { label: 'להבי צמצם', value: '11' },
      { label: 'קוטר פילטר', value: '77 מ"מ' },
    ],
    focalLength: 85,
    stops: [1.4, 2, 2.8, 4, 5.6, 8, 11, 16],
  },
]
