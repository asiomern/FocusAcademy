import { chromium, webkit } from 'playwright-core'
const U = process.argv[2] ?? 'http://localhost:5173/', shots = process.argv[3], W = +(process.argv[4] ?? 390), scale = +(process.argv[5] ?? 1)
const b = process.env.WK ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' }); let fail = 0
const ok = (n, v, x = '') => { if (!v) fail++; console.log(v ? 'PASS' : 'FAIL', n, x) }
const open = async (state = {}) => { const c = await b.newContext({ viewport: { width: W, height: W > 800 ? 900 : 844 }, isMobile: W < 800, hasTouch: W < 800 }); await c.addInitScript((s) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify(s)) }, { met: true, name: 'דנה', ...state, settings: { textScale: scale, reduceMotion: true } }); const p = await c.newPage(); p.setDefaultTimeout(6000); p.errs = []; p.on('pageerror', (e) => /Viewport size changed/.test(e) || p.errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && p.errs.push(m.text())); return p }
const kit = (p, tag) => {
  let n = 0
  const k = {
    has: (t) => p.getByText(t).first().waitFor(),
    shot: async () => { await p.waitForTimeout(350); const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) ok(`${tag} overflow ${n}`, false, o); if (shots) { await p.waitForTimeout(450); await p.screenshot({ path: `${shots}-${tag}${n}.png`, fullPage: true }) } n++ },
    waiting: async () => (await p.getByRole('button', { name: 'לדלג בינתיים' }).count()) === 1,
    next: () => p.getByRole('button', { name: 'ממשיכים', exact: true }).click(),
    check: () => p.getByRole('button', { name: 'לבדוק את התשובה' }).click(),
    again: () => p.getByRole('button', { name: 'ניסיון נוסף' }).click(),
    pick: (t) => p.locator('main label', { hasText: t }).first().click(),
    slide: async (name, v) => { const r = p.getByRole('slider', { name }); await r.focus(); await r.fill(String(v)); await p.waitForTimeout(550) },
    clean: async () => !(await p.locator('main [data-mark]').count()),
  }; return k
}
const T = {
  async one() {
    const p = await open(), k = kit(p, 'a'); await p.goto(U); ok('home starts with the first short lesson', (await p.locator('section[aria-labelledby=hello] h3').innerText()) === 'איך נוצרת תמונה?'); await p.getByRole('link', { name: 'להתחיל ללמוד' }).click(); await k.has('פעם עצרת'); await k.shot(); await p.getByRole('button', { name: 'בואו נגלה' }).click()
    await k.has('מה צריך כדי'); ok('skip offered, forward waits', await k.waiting() && await p.getByRole('button', { name: 'ממשיכים', exact: true }).isDisabled()); await k.shot(); await p.getByRole('button', { name: 'להוריד את המכסה' }).click(); await k.has('תמונה נוצרת מאור'); await k.shot(); await k.next()
    for (const x of ['העדשה', 'החיישן']) await p.getByRole('radio', { name: x }).check(); await k.has('האור עובר דרך העדשה'); await k.shot(); await k.next()
    const tap = async (l) => { for (const x of l) await p.locator('main button', { hasText: x }).click() }
    await tap(['החיישן', 'העדשה', 'האריה']); await k.check(); await k.has('כמו כדור'); await k.again(); await tap(['האריה', 'העדשה', 'החיישן']); await k.check(); await k.has('איזה יופי, '); ok('order: wrong, hint, retry, right', true); await k.shot(); await k.next()
    await k.slide('כמה אור', 2); await k.slide('כמה אור', 4); await k.has('מעט מדי אור, והתמונה כהה'); await k.shot(); await k.next()
    await k.shot(); await k.pick('הראשונה'); ok('no hint before checking', await k.clean()); await k.check(); await k.has('זו תמונה כהה'); const revealed = await p.getByText('התשובה היא').count(); ok('first miss explains, does not reveal, offers retry', !revealed); await k.shot(); await k.again(); await k.pick('השלישית'); await k.check(); await k.has('התשובה היא'); ok('second miss reveals and unblocks', !(await k.waiting())); await k.again(); await k.pick('השנייה'); await k.check(); await k.has('בדיוק! כשיש'); await k.next()
    await k.has('תמונה היא אור'); await k.shot(); const before = await p.evaluate(() => JSON.parse(localStorage.getItem('focus-academy:v1')).completedLessons.length); await p.getByRole('button', { name: 'סיום השיעור' }).click(); await k.has('עוד שיעור מאחוריך'); await k.has('פתח גדול ופתח קטן'); await k.shot(); await p.getByRole('link', { name: 'לשיעור הבא' }).click(); await k.has('העיניים שלך'); const after = await p.evaluate(() => JSON.parse(localStorage.getItem('focus-academy:v1')).completedLessons); ok('completed only on finish, then next lesson', before === 0 && after.join() === 'basics/how-a-photo-forms', after.join()); ok('lesson 1 errors', !p.errs.length, p.errs.join('|'))
  },
  async two() {
    const p = await open(), k = kit(p, 'b'); await p.goto(U + 'course/basics/opening?step=1'); await k.pick('האור לא הגיע'); await k.shot(); await k.check(); await k.has('המכסה נשאר'); await k.next()
    await k.slide('גודל הפתח', 2); await k.shot(); await k.slide('גודל הפתח', 4); await k.has('הפעלת צמצם'); await k.next()
    await k.pick('מקטינים'); await k.check(); await k.has('עובר פחות אור'); await k.shot(); await k.again(); await k.pick('מגדילים'); await k.check(); await k.next()
    const li = p.locator('main ul > li'); await li.nth(0).locator('label', { hasText: 'פתח קטן' }).click(); await li.nth(1).locator('label', { hasText: 'פתח קטן' }).click(); ok('match: no hint before checking', await k.clean()); await k.check(); await k.has('חלק כבר במקום'); await k.shot(); await k.again(); await li.nth(0).locator('label', { hasText: 'פתח גדול' }).click(); await k.check(); await k.has('לפי הבהירות'); ok('match: right ones stay, retry works', true); await k.next()
    await k.slide('גודל הפתח', 3); await k.check(); await k.has('עדיין נכנס יותר מדי'); await k.again(); await k.slide('גודל הפתח', 2); await k.check(); await k.has('הקטנת את הפתח'); await k.shot(); await k.next(); await k.has('צמצם הוא גודל הפתח'); await k.shot(); ok('lesson 2', !p.errs.length, p.errs.join('|'))
  },
  async three() {
    const p = await open(), k = kit(p, 'c'); await p.goto(U + 'course/basics/time?step=2'); const h = p.locator('main button[data-open]'); await k.shot()
    const hold = async (ms) => { await h.scrollIntoViewIfNeeded(); const r = await h.boundingBox(); await p.mouse.move(r.x + 40, r.y + 20); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up() }
    await hold(200); await k.has('כהה מדי'); await hold(1100); await k.has('תמונה טובה'); await k.has('הרגשת את זה'); ok('hold: short is dark, longer is right', true); await k.shot(); await hold(2600); await k.has('בהירה מדי'); await h.focus(); await p.keyboard.down('Space'); await p.waitForTimeout(1000); await p.keyboard.up('Space'); await k.has('מספיק זמן'); ok('hold works with the keyboard', true); await k.next()
    await k.pick('הפתח שבעדשה'); await k.check(); await k.has('ובו לא נגענו'); await k.shot(); await k.again(); await k.pick('החיישן קלט'); await k.check(); await k.next(); await p.getByRole('radio', { name: 'נכון', exact: true }).check(); await k.shot(); await k.check(); await k.has('פחות זמן, פחות אור'); await k.next(); await k.slide('זמן פתוח', 2); await k.check(); await k.has('הארכת את הזמן'); await k.shot(); await k.next(); await k.has('כמה זמן נכנס אור'); ok('lesson 3', !p.errs.length, p.errs.join('|'))
  },
  async four() {
    const p = await open(), k = kit(p, 'd'); await p.goto(U + 'course/basics/opening-or-time?step=2'); await k.slide('גודל הפתח', 4); await k.slide('זמן פתוח', 0); await k.slide('גודל הפתח', 0); await k.slide('זמן פתוח', 4); await k.has('אותה כמות אור'); await k.shot(); await k.next()
    const li = p.locator('main ul > li'), choose = (i, t) => li.nth(i).locator('label', { hasText: t }).click(); await choose(0, 'מהירות'); await choose(1, 'צמצם'); await k.check(); await k.has('פתח הוא גודל'); await k.shot(); await k.next(); await choose(0, 'צמצם'); await choose(1, 'צמצם'); await choose(2, 'מהירות'); await k.check(); await k.has('רק הזמן'); await k.shot(); await k.again(); await choose(1, 'מהירות'); await k.check(); await k.next()
    await k.slide('זמן פתוח', 4); await k.check(); await k.has('החזרתי את הזמן'); ok('wrong dial explained and restored', (await p.getByRole('slider', { name: 'זמן פתוח' }).inputValue()) === '2'); await k.shot(); await k.slide('גודל הפתח', 2); await k.check(); await k.has('הגדלת את הפתח'); await k.next(); await k.has('ועכשיו רק'); await k.slide('זמן פתוח', 1); await k.check(); await k.has('קיצרת את הזמן'); await k.next(); await k.next()
    for (const a of ['העדשה', 'הפתח השני', 'כמה זמן', 'פותחים את הצמצם', 'מקצרים את הזמן', 'ההמחשה השנייה']) { await k.shot(); await k.pick(a); await p.getByRole('button', { name: /לשאלה הבאה|לתוצאות/ }).click() }
    await p.getByRole('heading', { name: '4 מתוך 6 נכונות' }).waitFor(); await k.has('התחלה טובה'); ok('gate advises and links back', await p.getByRole('link', { name: /לחזור לשיעור/ }).count() === 2); await k.shot(); await p.getByRole('button', { name: 'סיום השיעור' }).click(); await k.has('1 מתוך 4 שיעורים'); await k.has('השיעור הבא עוד בהכנה'); ok('no button to an unwritten lesson', !(await p.getByRole('link', { name: 'לשיעור הבא' }).count())); await k.shot(); ok('lesson 4', !p.errs.length, p.errs.join('|'))
  },
  async saved() {
    const old = { completedLessons: ['aperture/what-is-aperture', 'basics/light'], lessonSteps: { 'aperture/what-is-aperture': 0 }, lastLesson: { chapterId: 'aperture', lessonId: 'what-is-aperture' }, quizResults: [{ quizId: 'aperture-quiz', correct: 4, total: 5, at: 1 }], completedMissions: ['soft-background'] }
    const p = await open(old), k = kit(p, 'e'); await p.goto(U); await k.has('הושלמו 2 שיעורים'); ok('old progress kept, new lessons suggested', (await p.locator('section[aria-labelledby=hello] h3').innerText()) === 'איך נוצרת תמונה?'); await p.goto(U + 'course'); await k.shot(); await k.has('לוקחים שליטה'); await p.goto(U + 'course/aperture'); await k.shot(); ok('the deep lesson is still done', await p.locator('main li a', { hasText: 'צמצם ועומק שדה' }).getByText('הושלם').count() === 1); await p.goto(U + 'course/basics'); await k.has('הושלמו 0 מתוך 4'); ok('new lessons not marked done', true); await p.goto(U + 'course/basics/light'); await k.has('כמה אור יש'); await p.getByRole('button', { name: 'להשוות' }).click(); await k.has('השיעור הושלם'); ok('old address and completion of the moved lesson', true); await p.goto(U + 'me'); await k.has('4 מתוך 5'); await k.shot(); ok('saved state errors', !p.errs.length, p.errs.join('|'))
    const q = await open({ lastLesson: { chapterId: 'aperture', lessonId: 'what-is-aperture' }, lessonSteps: { 'aperture/what-is-aperture': 5 } }); await q.goto(U); await q.getByRole('link', { name: 'להמשיך ללמוד' }).click(); await q.getByText('6 מתוך 11').waitFor({ state: 'attached' }); ok('deep lesson resumes mid-way', true)
  },
}
await Promise.all(Object.entries(T).map(([n, f]) => f().catch((e) => ok(n, false, String(e).slice(0, 500)))))
console.log('failures', fail); await b.close()
