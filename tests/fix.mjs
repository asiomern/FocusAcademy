import { chromium } from 'playwright-core'
const U = process.argv[2] ?? 'http://localhost:5173/', shots = process.argv[3], W = +(process.argv[4] ?? 390), scale = +(process.argv[5] ?? 1)
const b = await chromium.launch({ channel: 'chrome' }); let fail = 0
const ok = (n, v, x = '') => { if (!v) fail++; console.log(v ? 'PASS' : 'FAIL', n, x) }
const open = async () => { const c = await b.newContext({ viewport: { width: W, height: W > 800 ? 900 : 844 }, isMobile: W < 800, hasTouch: W < 800, reducedMotion: 'reduce' }); await c.addInitScript((s) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify({ met: true, settings: { textScale: s, reduceMotion: true } })) }, scale); const p = await c.newPage(); p.setDefaultTimeout(8000); p.errs = []; p.on('pageerror', (e) => /Viewport size changed/.test(e) || p.errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && p.errs.push(m.text())); return p }
const L = U + 'course/aperture/what-is-aperture?step='
const T = {
  async light() {
    const p = await open(), shot = (n) => p.waitForTimeout(500).then(() => shots && p.screenshot({ path: `${shots}-${n}.png`, fullPage: true })), has = (t) => p.getByText(t).first().waitFor()
    await p.goto(L + 5); await has('חלק אחד מתוך 250 של שנייה'); const early = await p.getByText('מהירות תריס היא הזמן').count(); await shot('s1'); await p.getByRole('radio', { name: '1/30' }).check(); await has('הוא מרוח'); await p.getByRole('radio', { name: '1/4', exact: true }).check(); await has('מהירות תריס היא הזמן'); ok('shutter step', !early); await shot('s2')
    await p.goto(L + 6); await has('1/250 פירושו'); await shot('l1'); const r = p.getByRole('slider'); await r.focus(); await p.keyboard.press('ArrowUp'); await has('הפך ל‑'); const t = await p.locator('main').innerText(); ok('closing one stop doubles the time', /סגרתם את הצמצם: נכנס חצי מהאור/.test(t) && /1\/125/.test(t)); await p.getByRole('radio', { name: 'ערב' }).check(); await has('יש מעט אור'); await has('פתח גדול וזמן קצר'); await shot('l2')
    await p.getByRole('radio', { name: 'שמש חזקה' }).check(); await r.focus(); await p.keyboard.press('Home'); await has('המספר מהבהב'); ok('too bright explained', true); await shot('l3'); ok('light: no errors', !p.errs.length, p.errs.join('|'))
  },
  async choose() {
    const p = await open(), shot = (n) => p.waitForTimeout(500).then(() => shots && p.screenshot({ path: `${shots}-${n}.png`, fullPage: true }))
    await p.goto(L + 7); const btn = () => p.locator('button:visible', { hasText: 'בדקו תשובה' }); ok('check disabled until a pick', await btn().isDisabled()); await shot('c0')
    const look = async (v) => { await p.locator('label:visible', { hasText: v }).click(); await p.waitForTimeout(250); return p.evaluate((v) => { const l = [...document.querySelectorAll('[role=radiogroup] label')].find((e) => e.checkVisibility() && e.textContent === v), c = getComputedStyle(l); return l.outerHTML.replace(/f\/[\d.]+/, '') + c.borderColor + c.backgroundColor }, v) }
    const looks = [await look('f/1.4'), await look('f/11'), await look('f/2')]; ok('options look identical before checking', new Set(looks).size === 1); ok('no hint in the page', !(await p.locator('[data-mark=best],[data-mark=miss]').count()) && !/נקודת התחלה טובה|כאן עדיף/.test(await p.locator('main').innerText()))
    await btn().click(); await p.getByText('הוא נקודת התחלה טובה').waitFor(); ok('right answer', true); await shot('c1')
    const next = () => p.locator('button:visible', { hasText: 'לתמונה הבאה' }).click(); const again = () => p.locator('button:visible', { hasText: 'ניסיון נוסף' }).click(); await next(); await look('f/16'); await btn().click(); await p.getByText('שניהם בתוך אזור החדות').waitFor(); ok('first miss explains without the answer', !(await p.locator('[data-mark=best]:visible').count()) && !(await p.locator('p:visible', { hasText: 'כאן עדיף' }).count())); await again(); await look('f/1.4'); await btn().click(); const m = p.locator('main'); await p.getByText('כאן עדיף להתחיל').waitFor(); ok('wrong answer: far friend blurred', /הרחוק: לא בפוקוס/.test(await m.innerText()) || (await p.getByText('הרחוק: לא בפוקוס').count()) > 0); await shot('c2')
    const r = p.locator('[role=slider]:visible'); await r.focus(); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowUp'); const f4 = await p.getByText('הרחוק: לא בפוקוס').count(); await p.keyboard.press('ArrowUp'); await p.getByText('הרחוק: בפוקוס').waitFor(); ok('f/4 not enough, f/5.6 covers both', f4 === 1); for (const x of ['בחוגה', 'במסך', 'בדיקה']) { await p.locator('label:visible', { hasText: x }).click(); await shot('h' + x.length) }
    await next(); await look('f/16'); await btn().click(); await shot('c3'); await next(); await look('f/4'); await btn().click(); await again(); await look('f/11'); await btn().click(); await p.getByText('התמונה נמרחת').waitFor(); await shot('c4'); ok('night demo', true)
    await p.locator('button:visible', { hasText: 'לתמונה הקודמת' }).click(); ok('going back keeps the answer', await p.locator('[data-mark=miss]:visible').count() === 1); ok('choose: no errors', !p.errs.length, p.errs.join('|'))
  },
  async quiz() {
    const p = await open(); await p.goto(L + 10); const picks = ['תמונה ראשונה', 'ירדה לחצי', 'f/1.4', 'בחוגה של המצלמה', 'מתעלמים']; let i = 0
    for (const a of picks) { if (shots) { await p.waitForTimeout(500); await p.screenshot({ path: `${shots}-q${i++}.png`, fullPage: true }) } await p.locator('label', { hasText: a }).click(); await p.getByRole('button', { name: /לשאלה הבאה|לתוצאות/ }).click() }
    await p.getByRole('heading', { name: '2 מתוך 5 נכונות' }).waitFor(); const li = p.locator('ol > li'); const n = await li.count(); let full = n === 5
    for (let k = 0; k < n; k++) { const x = li.nth(k), t = await x.innerText(); full &&= (await x.locator('[role=img], img').count()) > 0 && /הבחירה שלך:/.test(t) && /התשובה הנכונה:/.test(t) && /לנסות במצלמה/.test(t) }
    ok('summary: picture, choice, answer, explanation for all five', full); await p.waitForTimeout(600); if (shots) await p.screenshot({ path: `${shots}-qr.png`, fullPage: true })
    await p.getByRole('button', { name: 'לסיכום השיעור' }).click(); await p.waitForURL(/step=11/); await p.getByRole('button', { name: 'סיום השיעור' }).click(); await p.getByText('מעבר לשיעורי הפרק').waitFor(); await p.getByRole('link', { name: 'חזרה למסלול הלימוד' }).click(); await p.goto(U + 'course/aperture'); await p.locator('main li a', { hasText: 'צמצם ועומק שדה' }).getByText('הושלם').waitFor(); ok('lesson completes', true); ok('quiz: no errors', !p.errs.length, p.errs.join('|'))
    await p.goto(U + 'practice/quizzes'); await p.getByText('מבחן לדוגמה').click(); for (let k = 0; k < 3; k++) { await p.locator('main label').first().click(); await p.getByRole('button', { name: /לשאלה הבאה|לתוצאות/ }).click() } await p.getByText('התשובה הנכונה:').first().waitFor(); ok('sample quiz still works', !p.errs.length, p.errs.join('|').slice(0,600))
  },
  async guide() {
    const p = await open(); await p.goto(L + 8); const go = () => p.getByRole('button', { name: 'עשיתי, מה עכשיו?' }).click(), shot = async (n) => { await p.waitForTimeout(700); if (shots) await p.screenshot({ path: `${shots}-g${n}.png`, fullPage: true }) }
    await go(); await shot(1); await go(); await p.getByRole('radio', { name: 'במסך' }).check(); await shot(2); await go(); await go(); await p.getByRole('radio', { name: 'אחרי' }).check(); await shot(3); ok('guide', !p.errs.length, p.errs.join('|'))
    if (W < 800) for (const n of [5, 6, 7, 8, 9, 10, 11]) { await p.goto(L + n); await p.waitForTimeout(400); const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) ok('overflow step ' + n, false, o) }
  },
}
await Promise.all(Object.entries(T).map(([n, f]) => f().catch((e) => ok(n, false, String(e).slice(0, 500)))))
console.log('failures', fail); await b.close()
