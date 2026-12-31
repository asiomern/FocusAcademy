// node dyn.mjs <url> <chrome|webkit> <w> <h> <scale> : presses everything on every screen and step, and checks the scrolling again after each change. Then moving between screens, text size, the way up, and real finger drags (Chromium).
import { chromium, webkit } from 'playwright-core'
import { probe } from './probe.mjs'
import { written } from './screens.mjs'
const [, , U, which = 'chrome', W = 390, H = 664, scale = 1] = process.argv
const b = which === 'webkit' ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' })
const L = Object.fromEntries(Object.entries(written).map(([l, n]) => [l, l.startsWith('aperture') ? n + 1 : n]))
let bad = 0, states = 0, ups = 0; const fail = (at, w) => { bad++; console.log('FAIL', at, w) }, ok = (n, v, x = '') => v ? console.log('PASS', n) : fail(n, x)
const fresh = async (s = {}) => {
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, ...(which === 'webkit' ? {} : { isMobile: true }) })
  await c.addInitScript((s) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify(s)) }, { met: true, seenFilms: ['basics/how-a-photo-forms'], settings: { textScale: +scale, mascot: 'off' }, ...s })
  if (which === 'webkit') await c.addInitScript(() => { document.startViewTransition = undefined }) // the Windows build of WebKit crashes on view transitions, also before this version
  const p = await c.newPage(); p.on('pageerror', (e) => fail('page error', String(e))); return p
}
const check = async (p, at) => { states++; const r = await p.evaluate(probe, true); r.out.forEach((x) => fail(at, x)); return r.can }
const state = (p) => p.evaluate(() => location.search + document.querySelector('main').innerText + [...document.querySelectorAll('main input')].map((i) => i.checked + i.value) + [...document.querySelectorAll('main [aria-pressed],main [aria-expanded],main [role=slider]')].map((e) => e.getAttribute('aria-pressed') + e.getAttribute('aria-expanded') + e.getAttribute('aria-valuenow')))
const wayUp = async (p, at) => {
  await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(350); const was = await state(p)
  await p.locator('[data-more] button').click({ timeout: 6000 }).catch(() => fail(at, 'way up cannot be pressed')); await p.waitForFunction(() => scrollY === 0, null, { timeout: 6000 }).catch(() => fail(at, 'did not reach the top'))
  if ((await state(p)) !== was) fail(at, 'state changed on the way up'); ups++
}
const press = async (p, at, times) => {
  for (let i = 0; i < times; i++) {
    const n = await p.evaluate((i) => { // answers first, then the check button, then whatever is there
      const l = [...document.querySelectorAll('main label, main button')].filter((e) => !e.control?.matches('[type=text]') && !e.closest('nav,[inert]') && !e.disabled && e.checkVisibility() && !e.querySelector('input:disabled'))
      if (!l.length) return 0; const go = l.find((e) => /לבדוק|בדקו|לשאלה|לתוצאות|לסיכום|ניסיון נוסף/.test(e.innerText)); const e = i % 2 && go ? go : l[(i * 7) % l.length]; e.click(); return l.length }, i)
    if (!n) return; await p.waitForTimeout(520); const can = await check(p, `${at} press ${i + 1}`); if (can > 100 && i === times - 1) await wayUp(p, at)
  }
}
const jobs = [
  ...Object.entries(L).flatMap(([l, n]) => Array.from({ length: n }, (_, i) => async () => { const p = await fresh(), at = `course/${l}?step=${i + 1}`; await p.goto(U + at); await p.waitForTimeout(500); await press(p, at, 5); await p.context().close() })),
  ...['sample', 'aperture-quiz', 'basics-quiz'].map((q) => async () => { // to the results
    const p = await fresh(), at = 'practice/quiz/' + q; await p.goto(U + at); await p.waitForTimeout(500)
    for (let i = 0; i < 14; i++) { const o = p.locator('main label:visible'); if (!(await o.count())) break; await o.first().click(); await p.waitForTimeout(300); await check(p, `${at} answer ${i}`); const g = p.locator('main button:visible:not([disabled])').last(); await g.click(); await p.waitForTimeout(400); await check(p, `${at} next ${i}`) }
    ok(`${at} reaches the results`, !(await p.locator('main label:visible').count())); if ((await check(p, at + ' results')) > 100) await wayUp(p, at + ' results'); await p.context().close() }),
  async () => { const p = await fresh(); await p.goto(U + 'course'); await p.waitForTimeout(400); const h = p.locator('main h2 button'); for (const i of [0, 1, 2, 3, 3, 0, 0]) { await h.nth(i).click(); await p.waitForTimeout(700); await check(p, 'course level ' + i) }
    ok('levels closed again: still', (await p.evaluate(() => document.documentElement.dataset.still)) === String((await check(p, 'course closed')) <= 0)); await p.context().close() },
  async () => { const p = await fresh(); await p.goto(U + 'me'); await p.waitForTimeout(500); await press(p, 'me', 6); await p.context().close() },
  async () => { const p = await fresh(); await p.goto(U + 'practice/missions'); await p.waitForTimeout(500); await press(p, 'missions', 4); await p.context().close() },
  async () => { const p = await fresh({ met: false }); await p.goto(U); await p.waitForTimeout(900); await check(p, 'welcome'); await press(p, 'welcome', 3); await p.context().close() },
  async () => { // text size, while the app is open
    const p = await fresh(); for (const x of ['practice', 'course', 'practice/quiz/sample']) { await p.goto(U + x); for (const s of ['1.3', '1', '1.15']) { await p.evaluate((s) => document.documentElement.style.setProperty('--text-scale', s), s); await p.waitForTimeout(500); await check(p, `${x} text ${s}`) } } await p.context().close() },
  async () => { // from the bottom of a long screen into others, and back
    const p = await fresh(); await p.goto(U); await p.waitForTimeout(500)
    for (const t of ['תרגול', 'מסלול', 'האזור שלי', 'המצלמה שלי', 'בית', 'מסלול']) { await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(250); const was = await p.title(); await p.locator('header nav a', { hasText: t }).click(); await p.waitForFunction((w) => document.title !== w, was, { timeout: 6000 }); await p.waitForTimeout(600); if (await p.evaluate(() => scrollY)) fail('to ' + t, 'did not open at the top'); await check(p, 'to ' + t) }
    await p.goBack(); await p.waitForTimeout(900); const y = await p.evaluate(() => scrollY); await check(p, 'phone back'); ok('phone back returns to the depth it was left at', y > 0 || which === 'x', y); await p.context().close() },
  ...(which === 'webkit' ? [] : [async () => { // a finger
    const p = await fresh(), s = await p.context().newCDPSession(p)
    const drag = async (dy) => { const y0 = +H / 2; await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 40, y: y0 }] }); for (let i = 1; i <= 8; i++) { await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 40, y: y0 + (dy * i) / 8 }] }); await p.waitForTimeout(16) } const y = await p.evaluate(() => scrollY); await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(300); return y }
    for (const x of ['course', 'practice/simulators/aperture', 'course/basics/how-a-photo-forms?step=2', 'practice/quiz/sample', 'course/basics/time', 'practice', '']) { await p.goto(U + x); await p.waitForTimeout(700); const still = (await p.evaluate(() => document.documentElement.dataset.still)) === 'true', a = await drag(-200), c = await p.evaluate(() => scrollY), d = await drag(200); ok(`finger on ${x || 'home'}: ${still ? 'does not move' : 'scrolls'}`, still ? !a && !c && !d : a > 60, `${still} ${a} ${c} ${d}`) }
    await p.goto(U + 'practice/simulators/aperture'); await p.waitForTimeout(700); const r = p.locator('[role=slider]').first(); await r.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); const q = await r.boundingBox(), v = await r.getAttribute('aria-valuenow')
    for (const dx of [90, -90]) { const y = q.y + q.height / 2, x0 = q.x + q.width / 2; await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] }); for (let i = 1; i <= 8; i++) { await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (dx * i) / 8, y }] }); await p.waitForTimeout(16) } await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(400); if ((await r.getAttribute('aria-valuenow')) !== v) break }
    ok('the ring still turns with a finger on a still screen', (await r.getAttribute('aria-valuenow')) !== v)
    await s.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 }); await p.waitForTimeout(400); ok('zoomed in: free to move', (await p.evaluate(() => document.documentElement.dataset.still)) === 'false'); await p.context().close() }]),
]
let k = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (k < jobs.length) { const j = k++; await jobs[j]().catch((e) => fail('job ' + j, String(e).slice(0, 300))) } }))
console.log(`${which} ${W}x${H} x${scale}: ${states} states, ${ups} ways up, ${bad} failures`); await b.close()
