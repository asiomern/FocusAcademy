/**
 * Every photo in the app, with its credit. Files live in public/images as `<id>-<width>.webp`.
 * To add one: export the listed widths, then add an entry here. It appears on the credits screen by itself.
 */
export interface ImageInfo {
  title: string
  alt: string
  widths: number[]
  /** object-position that keeps the subject in frame when the photo is cropped. */
  focus: string
  author: string
  license: string
  licenseUrl: string
  source: string
  changes?: string
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`
const cc0 = { license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.he' }
const stock = [640, 1280, 1920]

export const images = {
  hero: {
    title: 'אריה בצל', alt: 'אריה שוכב בצל ומביט אל המצלמה, מאחוריו ענפים', widths: [640, 1280, 1920], focus: '22% 40%', author: 'Jonatan Pie', ...cc0,
    source: commons('Relaxing after a long night (Unsplash).jpg'), changes: 'הרקע הופרד מהנושא כדי להדגים טשטוש.',
  },
  photographer: {
    title: 'צלם בסירה', alt: 'צלם יושב בסירה ירוקה ומצלם', widths: stock, focus: '45% 40%', author: 'Michelle Spencer', ...cc0,
    source: commons('Photographer in a green boat (Unsplash).jpg'),
  },
  portrait: {
    title: 'פורטרט בעיר', alt: 'פורטרט שחור־לבן של אישה, מאחוריה אורות מטושטשים', widths: stock, focus: '52% 30%', author: 'Chelsea Ferenando', ...cc0,
    source: commons('Fashionable woman and bokeh (Unsplash).jpg'),
  },
  trails: {
    title: 'שובלי אור', alt: 'שובלי אור אדומים ולבנים של אוטובוס בלילה', widths: stock, focus: '35% 60%', author: 'Paul Smith', ...cc0,
    source: commons('The Night Bus (Unsplash).jpg'),
  },
  lights: {
    title: 'עיירה בלילה', alt: 'עיירה מוארת בלילה למרגלות הר מושלג', widths: stock, focus: '50% 70%', author: 'Yoosun Won', ...cc0,
    source: commons('Yoosun Won 2015-06-28 (Unsplash).jpg'),
  },
  elder: {
    title: 'פורטרט מקרוב', alt: 'פורטרט שחור־לבן של גבר עם נמשים', widths: stock, focus: '50% 42%', author: 'Jeremy Bishop', ...cc0,
    source: commons('Curly hair and freckles man (Unsplash).jpg'),
  },
  lines: {
    title: 'מדרגות לולייניות', alt: 'גרם מדרגות לולייני מלמעלה', widths: stock, focus: '50% 50%', author: 'Won Young Park', ...cc0,
    source: commons('A worn spiral staircase (Unsplash).jpg'),
  },
  closeup: {
    title: 'פורטרט עם פרח', alt: 'פורטרט של גבר שפרח אדום מכסה חלק מפניו', widths: stock, focus: '50% 42%', author: 'Henri Meilhac', ...cc0,
    source: commons("Man's face with a flower (Unsplash).jpg"), changes: 'הגרעיניות רוככה מעט, כדי שהקובץ ייטען מהר.',
  },
  friends: {
    title: 'חברים ביער', alt: 'שני חברים נשענים על מעקה עץ, אחד קרוב יותר למצלמה', widths: stock, focus: '45% 55%', author: 'Elijah Henderson', ...cc0,
    source: commons('Friends near a forest (Unsplash).jpg'),
  },
  valley: {
    title: 'עמק בזריחה', alt: 'סלעים קרובים ומאחוריהם עמק והרים בשמש נמוכה', widths: stock, focus: '55% 60%', author: 'Jasper Boer', ...cc0,
    source: commons('Mountain Valley (Unsplash).jpg'),
  },
  modedial: {
    title: 'חוגת המצבים של A7 III', alt: 'חוגת המצבים וחוגת פיצוי החשיפה של Sony A7 III, מנקודת המבט של הצלם', widths: [640, 1280], focus: '50% 50%', author: '昼落ち',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.he',
    source: commons('Sony Alpha7 III 20 apr 2018c.jpg'), changes: 'התמונה נחתכה, סובבה והוכהתה. הגרסה הערוכה מופצת באותו רישיון.',
  },
  back: {
    title: 'הגב של A7 III', alt: 'גב מצלמת Sony A7 III: המסך, הכפתורים והחוגות', widths: [640, 1280], focus: '50% 50%', author: '昼落ち',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.he',
    source: commons('Sony Alpha7 III 20 apr 2018d.jpg'), changes: 'התמונה נחתכה, הוכהתה והצבעים רוככו. הגרסה הערוכה מופצת באותו רישיון.',
  },
  ring: {
    title: 'טבעת הצמצם של ‎85mm GM', alt: 'טבעת הצמצם של העדשה: A באדום, ואחריה 16 עד 1.4', widths: [640, 1280], focus: '50% 50%', author: 'Henry Söderlund',
    license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.he',
    source: commons('Sony FE 85mm F1.4 GM - by Henry Söderlund (51195890541).jpg'), changes: 'התמונה נחתכה והובהרה.',
  },
  camera: {
    title: 'Sony A7 III', alt: 'גוף מצלמת Sony A7 III', widths: [640, 1280], focus: '50% 50%', author: '昼落ち',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.he',
    source: commons('Sony Alpha7 III 20 apr 2018f.jpg'), changes: 'המצלמה הופרדה מהרקע המקורי, מעמד התצוגה הוסר והתאורה הוכהתה. הגרסה הערוכה מופצת באותו רישיון.',
  },
  lens: {
    title: 'Sony FE 85mm f/1.4 GM', alt: 'עדשת Sony FE 85mm f/1.4 GM', widths: stock, focus: '50% 50%', author: 'Henry Söderlund',
    license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.he',
    source: commons('Sony FE 85mm F1.4 GM - by Henry Söderlund (51195890541).jpg'), changes: 'הותאם גודל בלבד.',
  },
} satisfies Record<string, ImageInfo>

export type ImageId = keyof typeof images
