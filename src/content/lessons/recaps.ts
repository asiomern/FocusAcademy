import type { RecapCard } from '../types'

/**
 * What every lesson leaves behind, as picture cards. Every lesson ends with them, also one that has a quiz. A short lesson shows them again at the start of the next one.
 * The words repeat what the lesson itself has already said. Nothing new is taught here. *Stars* mark the ideas to remember.
 * `name` must not give away the question that opens the next lesson. `text` may: there it opens only when it is asked for.
 */
export const recaps = {
  howAPhotoForms: [
    { name: 'אור', text: 'תמונה נוצרת *מאור*. בלי אור, אין תמונה.', visuals: [{ type: 'exposed', level: 0 }] },
    { name: 'הדרך', text: 'האור עובר דרך *העדשה*, *והחיישן* קולט אותו.', visuals: [{ type: 'journey' }] },
    { name: 'הכמות', text: 'מעט מדי אור, והתמונה *כהה*. יותר מדי, והיא *בהירה מדי*.', visuals: [{ type: 'exposed', level: -2 }, { type: 'exposed', level: 2 }] },
  ],
  opening: [
    { name: 'צמצם', text: '*הפתח* שבתוך העדשה. הוא כמו חלון שדרכו נכנס האור.', visuals: [{ type: 'opening', size: 2 }] },
    { name: 'פתח גדול', text: 'נכנס דרכו *הרבה אור*.', visuals: [{ type: 'opening', size: 4 }] },
    { name: 'פתח קטן', text: 'נכנס דרכו *מעט אור*.', visuals: [{ type: 'opening', size: 0 }] },
  ],
  time: [
    { name: 'תריס', text: 'הווילון שלפני החיישן. *מהירות תריס* היא הזמן שהוא פתוח.', visuals: [{ type: 'time', length: 2 }] },
    { name: 'זמן קצר', text: 'החיישן מספיק לקלוט רק *מעט אור*.', visuals: [{ type: 'time', length: 0 }] },
    { name: 'זמן ארוך', text: 'האור ממשיך להצטבר, ונאסף *יותר אור*.', visuals: [{ type: 'time', length: 4 }] },
  ],
  openingOrTime: [
    { name: 'צמצם', text: 'גודל הפתח. כמו *כמה רחב* הזרם בברז.', visuals: [{ type: 'opening', size: 3 }] },
    { name: 'מהירות תריס', text: 'כמה זמן נכנס אור. כמו *כמה זמן* הברז פתוח.', visuals: [{ type: 'time', length: 3 }] },
    { name: 'שניהם יחד', text: 'פתח גדול לזמן קצר ופתח קטן לזמן ארוך יכולים לאסוף *אותה כמות אור*.', visuals: [{ type: 'opening', size: 4 }, { type: 'opening', size: 0 }] },
  ],
  aperture: [
    { name: 'המספר', text: '*מספר f קטן* הוא פתח גדול. *מספר f גדול* הוא פתח קטן.', visuals: [{ type: 'opening', size: 4 }, { type: 'opening', size: 0 }] },
    { name: 'הרקע', text: 'פתח גדול נותן *רקע רך*. פתח קטן נותן *רקע חד*.', visuals: [{ type: 'scene', position: 0, alt: '' }] },
    { name: 'הזמן', text: 'פתח קטן צריך *זמן ארוך יותר* כדי לאסוף אותה כמות אור.', visuals: [{ type: 'time', length: 4 }] },
  ],
} satisfies Record<string, RecapCard[]>
