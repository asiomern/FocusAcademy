// node feel.mjs <url> <shots|-> <w> <h> <scale>   (WK=1 for WebKit). Sticky strip, continuity, cap, retry, checks that do not leak, task order, closing screen.
import { chromium, webkit } from 'playwright-core'
const U = process.argv[2], shots = process.argv[3] === '-' ? '' : process.argv[3], W = +(process.argv[4] ?? 390), H = +(process.argv[5] ?? 844), scale = +(process.argv[6] ?? 1)
const b = process.env.WK ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' }); let fail = 0, n = 0
const ok = (t, v, x = '') => { if (!v) fail++; console.log(v ? 'PASS' : 'FAIL', t, x) }
const open = async (path, state = {}) => { const c = await b.newContext({ viewport: { width: W, height: H }, ...(W < 800 ? { isMobile: true, hasTouch: true } : {}) }); await c.addInitScript((s) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify(s)) }, { met: true, name: 'דנה', settings: { textScale: scale, reduceMotion: false }, ...state }); const p = await c.newPage(); p.setDefaultTimeout(15000); p.errs = []; p.on('pageerror', (e) => /Viewport size/.test(e) || p.errs.push(String(e))); await p.goto(U + path); await p.locator('[role=progressbar]').first().waitFor(); await p.evaluate(() => document.fonts.ready.then(() => 0)); await p.waitForTimeout(700); return p }
const shot = async (p, name) => { await p.waitForTimeout(1100); const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) ok('overflow ' + name, false, o); if (shots) await p.screenshot({ path: `${shots}${name}.png` }) }
const strip = (p) => p.evaluate(() => { const r = document.querySelector('[role=progressbar]').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => +v.toFixed(1)).join() })
const pageY = (l) => l.evaluate((e) => e.getBoundingClientRect().top + scrollY), away = (p) => p.mouse.move(2, 300)
const btn = (p, name) => p.getByRole('button', { name, exact: true })
const slide = async (p, name, v) => { const r = p.getByRole('slider', { name }); await r.focus(); await r.fill(String(v)); await p.waitForTimeout(550) }
// Visible means between the strip and the tab bar.
const free = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(), top = document.querySelector('[role=progressbar]').parentElement.getBoundingClientRect().bottom, nav = document.querySelector('nav[aria-label="אזורים"]').getBoundingClientRect(), low = nav.top > 100 ? nav.top : innerHeight; return r.top >= top - 1 && r.bottom <= low + 1 })
const dark = (p) => p.evaluate(() => getComputedStyle(document.querySelector('[class*=exposed] > div')).filter)
const T = {
  async strip() {
    const p = await open('course/basics/how-a-photo-forms?step=1'), first = await strip(p)
    await p.evaluate(() => { document.querySelector('[role=progressbar]').mine = 1; window.seen = new Set(); const f = () => { const r = document.querySelector('[role=progressbar]')?.getBoundingClientRect(); window.seen.add(r ? [r.x, r.y, r.width].map(Math.round).join() : 'gone'); requestAnimationFrame(f) }; f() })
    ok('no button back to the opening', !(await btn(p, 'לפתיחה').count()))
    for (const y of [150, 400, 9999]) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); if ((await strip(p)) !== first) ok('strip stays while scrolling', false, y) }
    await shot(p, 'scrolled'); for (let i = 0; i < 5; i++) { await p.getByRole('button', { name: /לדלג בינתיים|ממשיכים/ }).last().click(); await p.waitForTimeout(150); if (i === 2) await shot(p, 'moved') }
    const seen = await p.evaluate(() => [...window.seen]), same = await p.evaluate(() => document.querySelector('[role=progressbar]').mine === 1)
    ok('one strip, one place, through scrolling and all steps', same && seen.length === 1, seen.join(' / '))
    await btn(p, 'סיום השיעור').click(); await p.getByText('עוד שיעור מאחוריך').waitFor(); ok('strip stays on the closing screen', (await strip(p)) === first && await p.evaluate(() => document.querySelector('[role=progressbar]').mine === 1)); await shot(p, 'end')
    if (scale === 1) ok('both ways out are in view', await free(p.getByRole('link', { name: 'לשיעור הבא' })) && await free(p.getByRole('link', { name: 'חזרה למסלול הלימוד' }))); await p.reload(); await p.getByText('עוד שיעור מאחוריך').waitFor()
    await p.getByRole('link', { name: 'חזרה למסלול הלימוד' }).click(); await p.waitForURL(/course\?level=zero$/); ok('back to the course, no errors', !p.errs.length, p.errs.join())
  },
  async cap() {
    const p = await open('course/basics/how-a-photo-forms?step=1'), color = (t) => btn(p, t).evaluate((e) => getComputedStyle(e).backgroundColor)
    const copper = await color('להוריד את המכסה'), place = await pageY(btn(p, 'להוריד את המכסה')); if (H > 700 && W < 800 && scale === 1) ok('cap button fits the first screen', await free(btn(p, 'להוריד את המכסה'))); await btn(p, 'להוריד את המכסה').click(); await away(p)
    const light = []; for (let i = 0; i < 14; i++) { light.push(parseFloat((await dark(p)).match(/[\d.]+/)[0])); if (i === 2 && shots) await p.screenshot({ path: `${shots}cap.png` }); await p.waitForTimeout(110) } await p.waitForTimeout(500)
    ok('light only grows, never flashes', light.every((v, i) => !i || v >= light[i - 1] - 0.001) && Math.max(...light) <= 1.001, light.map((v) => v.toFixed(2)).join(' '))
    const green = await color('להחזיר את המכסה'), after = await pageY(btn(p, 'להחזיר את המכסה')); ok('button turns green, same place', green !== copper && Math.abs(after - place) < 1, green); ok('task done', await btn(p, 'ממשיכים').isEnabled()); await shot(p, 'capoff'); await p.locator('[role=status]').scrollIntoViewIfNeeded(); await shot(p, 'success')
    await btn(p, 'להחזיר את המכסה').click(); await away(p); await p.waitForTimeout(900); ok('and back again', (await color('להוריד את המכסה')) === copper && /\(0\)/.test(await dark(p)) && await btn(p, 'ממשיכים').isEnabled()); await btn(p, 'להוריד את המכסה').click(); await p.waitForTimeout(1900); ok('and off again', /\(1\)/.test(await dark(p)))
  },
  async retry() {
    const p = await open('course/basics/how-a-photo-forms?step=5'); await p.locator('main label', { hasText: 'הראשונה' }).click(); await btn(p, 'לבדוק את התשובה').click(); await p.waitForTimeout(900); const r = btn(p, 'ניסיון נוסף')
    ok('retry is in view without scrolling', await free(r)); const box = await r.boundingBox(); ok('retry is easy to press', box.height >= 44 && box.width >= 100, `${box.width | 0}x${box.height | 0}`); ok('no answer yet', !(await p.getByText('התשובה היא').count())); await shot(p, 'retry')
    await r.click(); await p.waitForTimeout(700); ok('question is clean and in view', !(await p.locator('main input:checked').count()) && await free(p.locator('main [role=radiogroup]'))); ok('focus is on the answers', await p.evaluate(() => document.activeElement.type === 'radio')); ok('still the same step', /step=5/.test(p.url()))
    for (const [path, act] of [['course/basics/how-a-photo-forms?step=3', async (q) => { for (const x of ['החיישן', 'העדשה', 'האריה']) await q.locator('main button', { hasText: x }).click() }], ['course/basics/opening?step=4', async (q) => { for (const i of [0, 1]) await q.locator('main ul > li').nth(i).locator('label', { hasText: 'פתח קטן' }).click() }]]) { const q = await open(path); await act(q); await btn(q, 'לבדוק את התשובה').click(); await q.waitForTimeout(900); ok('retry in view ' + path.slice(-14), await free(btn(q, 'ניסיון נוסף'))); await shot(q, 'retry' + n++); await btn(q, 'ניסיון נוסף').click(); await q.waitForTimeout(600); ok('reset ' + path.slice(-14), await btn(q, 'לבדוק את התשובה').isDisabled()) }
  },
  async fix() {
    const p = await open('course/basics/opening?step=5'), before = await dark(p), tone = () => p.locator('[data-tone]').getAttribute('data-tone'); ok('check waits for a decision', await btn(p, 'לבדוק את התשובה').isDisabled())
    let leak = false; for (const v of [3, 2, 1, 0, 1]) { await slide(p, 'גודל הפתח', v); if ((await dark(p)) !== before || (await tone()) !== 'bright') leak = true } ok('photo does not give the answer away', !leak); await shot(p, 'decide')
    await btn(p, 'לבדוק את התשובה').click(); await p.getByText('כבר קרוב').waitFor(); await p.waitForTimeout(700); ok('after checking the photo shows the outcome', (await dark(p)) !== before && (await tone()) === 'dark'); ok('retry in view', await free(btn(p, 'ניסיון נוסף'))); await shot(p, 'fixmiss'); await btn(p, 'ניסיון נוסף').click(); await slide(p, 'גודל הפתח', 2); ok('still no leak on the second try', (await tone()) === 'dark'); await btn(p, 'לבדוק את התשובה').click(); await p.getByText('הקטנת את הפתח').waitFor(); ok('right', (await tone()) === 'right' && await btn(p, 'ממשיכים').isEnabled()); await shot(p, 'fixright'); ok('fix: no errors', !p.errs.length, p.errs.join())
  },
  async task() {
    const p = await open('course/basics/time?step=2'), y = (l) => l.boundingBox().then((r) => r.y), goal = p.getByText('לצלם תמונה כהה'), h = btn(p, 'לוחצים ומחזיקים'); ok('task comes before the control', (await y(goal)) < (await y(h)) && await free(goal)); if (H > 800 && scale === 1) ok('task and control fit one screen', await free(h)); ok('one task at a time', !(await p.getByText('לצלם תמונה טובה').count()))
    const hold = async (ms) => { await p.locator('main button[data-open]').scrollIntoViewIfNeeded(); const r = await p.locator('main button[data-open]').boundingBox(); await p.mouse.move(r.x + 40, r.y + 20); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up() }
    const at = await pageY(h); await hold(200); await p.getByText('לצלם תמונה טובה').waitFor(); ok('control did not move when the task changed', scale !== 1 || W < 380 || Math.abs((await pageY(h)) - at) < 1, (await pageY(h)) - at); await shot(p, 'task2'); await hold(1100); await p.getByText('ההסבר מחכה').waitFor(); await p.getByText('הרגשת את זה').waitFor(); await shot(p, 'taskdone'); ok('task: no errors', !p.errs.length, p.errs.join())
    const q = await open('course/basics/opening?step=2'); if (H > 800 && scale === 1) ok('slider fits the first screen', await free(q.getByRole('slider'))); await shot(q, 'expose'); const r = q.getByRole('slider'); await r.focus(); for (const v of [1, 2, 3]) await r.fill(String(v)); await q.waitForTimeout(700); ok('passing by does not count', (await q.getByText('להגיע לתמונה טובה').count()) === 1)
  },
  async done() {
    const p = await open('course/basics/time?step=1', { completedLessons: ['basics/how-a-photo-forms', 'basics/opening', 'basics/opening-or-time'], lessonSteps: { 'basics/time': 5 } }); await p.goto(U + 'course/basics/time?step=end'); await p.getByText('רגע לפני').waitFor(); ok('closing address is not a shortcut to finishing', true)
    await p.goto(U + 'practice/missions'); await btn(p, 'סימון כהושלמה').first().click(); await p.getByText('המשימה הושלמה').waitFor(); await btn(p, 'לבטל את הסימון').scrollIntoViewIfNeeded(); await shot(p, 'mission'); await btn(p, 'לבטל את הסימון').click(); ok('mission mark can be taken back', !(await p.getByText('המשימה הושלמה').count()))
    await p.goto(U + 'course/basics/light?step=1'); await p.getByRole('link', { name: 'חזרה למסלול הלימוד' }).waitFor(); ok('sample lesson does not lead to an empty one', !(await p.getByRole('link', { name: 'לשיעור הבא' }).count()))
  },
}
await Promise.all(Object.entries(T).map(([t, f]) => f().catch((e) => ok(t, false, String(e).slice(0, 500))))); console.log('failures', fail); await b.close()
