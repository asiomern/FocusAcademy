import type { Opening } from './types'

/**
 * The first moment of every lesson. It raises curiosity and never teaches the answer.
 * Each one takes a different way in: a question, something from the body, a riddle, a challenge, a detail in a photo.
 * Short lines, in the voice of the guide.
 */
export const openings = {
  howAPhotoForms: {
    image: 'photographer', film: 'light-path', buddy: 'wave',
    hook: 'פעם עצרת לחשוב איך נוצר הרגע הזה?',
    lines: ['לוחצים על כפתור קטן, ובתוך שבריר שנייה נשמר רגע שלם מהחיים.', 'אבל מה קורה בתוך המצלמה בזמן הזה? היום נגלה את זה יחד.'],
    go: 'בואו נגלה',
  },
  opening: {
    image: 'elder',
    hook: 'העיניים שלך עושות את זה כל הזמן.',
    lines: ['באור חזק האישון מתכווץ. בחושך הוא נפתח.', 'גם בעדשה מסתתר משהו כזה, ובו אנחנו שולטים.'],
    go: 'לראות איך זה עובד',
  },
  time: {
    image: 'trails',
    hook: 'לאן נעלם האוטובוס?',
    lines: ['הוא עבר ממש כאן, מול המצלמה.', 'בתמונה נשארו רק האורות שלו. יש לזה סיבה, והיא לא תקלה.'],
    go: 'לפתור את התעלומה',
  },
  openingOrTime: {
    image: 'valley',
    hook: 'אותו נוף, שתי מצלמות.',
    lines: ['נניח שבאחת הפתח גדול, ובאחרת הוא קטן בהרבה.', 'ובכל זאת, שתי התמונות יוצאות בהירות באותה מידה. איך?'],
    go: 'אני רוצה לנסות',
  },
  aperture: {
    image: 'portrait',
    hook: 'מאחוריה יש עיר שלמה.',
    lines: ['האורות שלה הפכו לכתמים רכים, והמבט נשאר על הפנים.', 'אפשר לבחור את זה עוד לפני שלוחצים על הכפתור.'],
    go: 'לסובב את הטבעת',
  },
  light: {
    image: 'lights',
    hook: 'כמה אור יש בלילה?',
    lines: ['מספיק כדי לראות כל חלון בעיירה, או כדי שהכול ייבלע בחושך.', 'זה תלוי בכמה אור נאסוף.'],
    go: 'להשוות',
  },
} satisfies Record<string, Opening>
