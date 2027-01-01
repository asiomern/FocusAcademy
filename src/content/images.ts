import { covers } from './covers'

/**
 * Every picture in the app, with its credit. Files live in public/images as `<id>-<width>.webp`, and only the widths listed here exist.
 * Two kinds: illustrations made with AI for Focus Academy, and real photos of the camera and the lens, which keep their own licences.
 * Anything a learner must recognise on real gear stays a photo. See docs/VISUALS.md.
 */
export interface ImageInfo {
  title: string
  alt: string
  widths: readonly number[]
  /** object-position that keeps the subject in frame when the picture is cropped. */
  focus: string
  /** Missing on an illustration. An illustration is never credited to a photographer, and has no licence line. */
  photo?: { author: string; license: string; licenseUrl: string; source: string; changes?: string }
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`
const art = (title: string, alt: string, widths: readonly number[], focus: string): ImageInfo => ({ title, alt, widths, focus })

const scenes = {
  hero: art('אריה בסוואנה', 'אריה מאויר מביט אל הצופה, רובץ על סלע, מאחוריו עצי שיטה ושמש זהובה', [640, 1280, 1536], '50% 45%'),
  photographer: art('צלם בסירה', 'צלם מאויר בסירה ירוקה מצלם נוף של אגם', [640, 768], '50% 42%'),
  portrait: art('פורטרט בעיר', 'אישה מאוירת ברחוב בלילה, הפנים חדות ומאחוריה כתמי אורות רכים', [640, 768], '58% 38%'),
  trails: art('שובלי אור', 'שובלי אור אדומים ולבנים על כביש בלילה, בניינים ומדרכה נותרו חדים', [640, 768], '50% 62%'),
  lights: art('עיירה בלילה', 'עיירה מאוירת מוארת בחורף למרגלות הר מושלג', [640, 768], '50% 62%'),
  elder: art('פורטרט מקרוב', 'גבר מאויר עם נמשים, הראש מוטה מעט ושתי העיניים נראות בבירור', [640, 768], '56% 37%'),
  lines: art('מדרגות לולייניות', 'מדרגות לולייניות מאוירות במבט מלמעלה, קווים מובילים', [640, 768], '50% 50%'),
  closeup: art('פורטרט עם פרח', 'גבר מאויר אוחז פרח אדום המכסה חלק מפניו', [640, 768], '50% 42%'),
  friends: art('חברים ביער', 'שני חברים מאוירים על מעקה, אחד קרוב יותר למצלמה מהאחר', [640, 768], '49% 47%'),
  valley: art('עמק בזריחה', 'סלעים קרובים, עצים בעמק והרים מרוחקים בזריחה', [640, 768], '50% 56%'),
  kingfisher: art('שלדג על ענף', 'שלדג מאויר על ענף עם עלווה ברקע', [640, 768], '58% 48%'),
  cyclist: art('רכיבה על אופניים', 'רוכבת אופניים מאוירת, הקפאת תנועה בשביל שטוף שמש', [640, 768], '50% 52%'),
  'still-life': art('מצלמה ליד החלון', 'מצלמה כללית מאוירת ותפוז על שולחן ליד חלון מואר', [640, 768], '55% 58%'),
} satisfies Record<string, ImageInfo>

/** Real photos of the gear. Not to be replaced: the markers of the camera guide point at real buttons and numbers. */
const gear = {
  modedial: {
    title: 'חוגת המצבים של A7 III', alt: 'חוגת המצבים וחוגת פיצוי החשיפה של Sony A7 III, מנקודת המבט של הצלם', widths: [640, 1280], focus: '50% 50%',
    photo: { author: '昼落ち', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.he', source: commons('Sony Alpha7 III 20 apr 2018c.jpg'), changes: 'התמונה נחתכה, סובבה והוכהתה. הגרסה הערוכה מופצת באותו רישיון.' },
  },
  back: {
    title: 'הגב של A7 III', alt: 'גב מצלמת Sony A7 III: המסך, הכפתורים והחוגות', widths: [640, 1280], focus: '50% 50%',
    photo: { author: '昼落ち', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.he', source: commons('Sony Alpha7 III 20 apr 2018d.jpg'), changes: 'התמונה נחתכה, הוכהתה והצבעים רוככו. הגרסה הערוכה מופצת באותו רישיון.' },
  },
  ring: {
    title: 'טבעת הצמצם של ‎85mm GM', alt: 'טבעת הצמצם של העדשה: A באדום, ואחריה 16 עד 1.4', widths: [640, 1280], focus: '50% 50%',
    photo: { author: 'Henry Söderlund', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.he', source: commons('Sony FE 85mm F1.4 GM - by Henry Söderlund (51195890541).jpg'), changes: 'התמונה נחתכה והובהרה.' },
  },
  camera: {
    title: 'Sony A7 III', alt: 'גוף מצלמת Sony A7 III', widths: [640, 1280], focus: '50% 50%',
    photo: { author: '昼落ち', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.he', source: commons('Sony Alpha7 III 20 apr 2018f.jpg'), changes: 'המצלמה הופרדה מהרקע המקורי, מעמד התצוגה הוסר והתאורה הוכהתה. הגרסה הערוכה מופצת באותו רישיון.' },
  },
  lens: {
    title: 'Sony FE 85mm f/1.4 GM', alt: 'עדשת Sony FE 85mm f/1.4 GM', widths: [640, 1280, 1920], focus: '50% 50%',
    photo: { author: 'Henry Söderlund', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.he', source: commons('Sony FE 85mm F1.4 GM - by Henry Söderlund (51195890541).jpg'), changes: 'הותאם גודל בלבד.' },
  },
} satisfies Record<string, ImageInfo>

export type CoverId = `cover-${string}`
export type ImageId = keyof typeof scenes | keyof typeof gear | CoverId
const coverId = (path: string): CoverId => `cover-${path.replace('/', '-')}`
/** The cover of a chapter, or of a lesson as chapter/lesson. Missing when it was not drawn yet: the screen then shows a drawn stand-in, and nothing else changes. */
export const cover = (path: string): CoverId | undefined => (path in covers ? coverId(path) : undefined)

export const images: Record<ImageId, ImageInfo> = {
  ...scenes, ...gear,
  ...Object.fromEntries(Object.entries(covers).map(([path, c]) => [coverId(path), art(c.title, c.alt, c.widths, c.focus)])),
}
