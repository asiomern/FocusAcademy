// node again.mjs <url> <w> <h> <scale>   (WK=1 for WebKit, CALM=1 for reduced motion). Opening a screen again: what moves starts over, what was learned stays, and nothing is celebrated twice.
import { chromium, webkit } from 'playwright-core'
const U = process.argv[2], W = +(process.argv[3] ?? 390), H = +(process.argv[4] ?? 664), scale = +(process.argv[5] ?? 1), CALM = Boolean(process.env.CALM)
const b = process.env.WK ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' }); let fail = 0
const ok = (t, v, x = '') => { if (!v) fail++; console.log(v ? 'PASS' : 'FAIL', t, x) }
const open = async (path, state = {}) => {
  const c = await b.newContext({ viewport: { width: W, height: H }, ...(W < 800 ? { isMobile: !process.env.WK || undefined, hasTouch: true } : {}) })
  // WebKit for Windows sometimes crashes in a view transition, which is not what is checked here.
  if (process.env.WK) await c.addInitScript(() => { delete Document.prototype.startViewTransition })
  await c.addInitScript((s) => {
    if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify(s))
    // What was animated since the last look, and how many frames were asked for.
    window.seen = []; window.frames = 0
    addEventListener('animationstart', (e) => window.seen.push(e.animationName.replace(/^_?(.*?)_[\w-]{4,}.*$/, '$1')), true)
    const ask = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.frames++; return ask(f) }
  }, { met: true, seenFilms: ['basics/how-a-photo-forms'], ...state, settings: { textScale: scale, reduceMotion: CALM, mascot: 'off', ...state.settings } })
  const p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => /access control|Viewport size/.test(e) || ok('page error', false, String(e))); await p.goto(U + path); await p.locator('main h1, main h2').first().waitFor(); return p
}
const btn = (p, name) => p.locator('main').getByRole('button', { name, exact: true }), seen = (p) => p.evaluate(() => window.seen.splice(0).filter((x) => !/^(-ua|vt-|ride|breathe)/.test(x))), B = 'course/basics/', A = 'course/aperture/what-is-aperture?step='
const at = (p, n) => p.waitForURL((u) => u.searchParams.get('step') === String(n)).then(() => p.waitForTimeout(150))
const step = (p) => +new URL(p.url()).searchParams.get('step')
/** To the next step and back, with the buttons of the lesson. */
const away = async (p) => { const n = step(p); const skip = btn(p, 'לדלג בינתיים'); await ((await skip.count()) ? skip : btn(p, 'ממשיכים').or(btn(p, 'מתחילים'))).click(); await at(p, n + 1); await seen(p); await btn(p, 'לשלב הקודם').click(); await at(p, n); await p.waitForTimeout(350) }
/** Out of the lesson, to another area, and back by the browser. */
const out = async (p) => { const n = p.url(); await p.locator('nav[aria-label="אזורים"] a', { hasText: 'האזור' }).click(); await p.waitForURL(/\/me$/); await p.waitForTimeout(400); await seen(p); await p.goBack(); await p.waitForURL(n); await p.waitForTimeout(600) }
const pick = (p, text) => p.locator('main label', { hasText: text }).first().click(), check = (p) => btn(p, 'לבדוק את התשובה').click(), quiet = (p) => p.locator('main [data-news=true]').count().then((n) => !n)
const val = (l) => l.evaluate((e) => e.getAttribute('aria-valuenow') ?? e.value)
/** The answer is here, as it was, and the screen opens from its top like any other. */
const calmBack = async (p, name, text) => { ok(`${name}: the answer and its result stay`, (await p.locator('main').innerText()).includes(text)); ok(`${name}: no second success`, await quiet(p)); ok(`${name}: opens at the top, with the focus on the title`, await p.evaluate(() => scrollY < 2 && !document.activeElement?.className.includes('result')), await p.evaluate(() => scrollY)) }
const T = {
  async entrance() {
    const p = await open(B + 'how-a-photo-forms?step=6'); await p.waitForTimeout(1800); const first = (await seen(p)).sort().join(); await btn(p, 'לשלב הקודם').click(); await at(p, 5); await p.waitForTimeout(300); await seen(p); await btn(p, 'לדלג בינתיים').click(); await at(p, 6); await p.waitForTimeout(1800); const again = (await seen(p)).sort().join()
    ok('recap: the same animations again', first === again && (CALM || /develop/.test(first)), `${first} / ${again}`)
    for (const path of ['', 'practice', 'practice/missions', 'camera', B + 'opening']) { const q = await open(path); await q.waitForTimeout(900); const one = [...new Set(await seen(q))].sort().join(); await out(q); await q.waitForTimeout(600); const two = [...new Set(await seen(q))].sort().join(); ok(`${path || 'home'}: the same entrance`, one === two, `${one} / ${two}`); await q.context().close() }
  },
  async home() {
    const p = await open(''), r = p.locator('main [role=slider]'); await p.waitForFunction(() => document.querySelector('main [role=slider]').getAttribute('aria-valuenow') === '0'); await r.focus(); for (let i = 0; i < 2; i++) await p.keyboard.press('ArrowUp'); ok('home: the ring was turned', (await val(r)) === '2')
    await p.locator('nav[aria-label="אזורים"] a', { hasText: 'האזור' }).click(); await p.waitForURL(/\/me$/); await p.waitForTimeout(300); await p.locator('nav[aria-label="אזורים"] a', { hasText: 'בית' }).click(); await r.waitFor(); const start = +(await val(r)); ok('home: turns by itself again', CALM ? start === 2 : start > 2, start); await p.waitForTimeout(3600); ok('home: and stops where it was left', (await val(r)) === '2', await val(r))
  },
  async quick() {
    if (CALM) return
    const p = await open(''); await p.waitForFunction(() => { const v = +document.querySelector('main [role=slider]').getAttribute('aria-valuenow'); return v > 0 && v < 7 }); const ms = await p.evaluate(() => new Promise((done) => { const start = performance.now(); [...document.querySelectorAll('nav a')].find((a) => a.textContent.includes('האזור')).click(); const look = setInterval(() => { if (!document.querySelector('main [role=slider]')) { clearInterval(look); done(Math.round(performance.now() - start)) } }, 5) })); ok('a press during an animation opens the next screen at once', ms < 600, ms)
  },
  async play() {
    for (const [name, path] of [['one slider', B + 'how-a-photo-forms?step=4'], ['two sliders', B + 'opening-or-time?step=2'], ['ring', A + '2'], ['compare', A + '1']]) {
      const p = await open(path), all = p.locator('main').getByRole('slider'), first = all.first(); await first.focus(); await p.keyboard.press(name === 'ring' ? 'ArrowUp' : 'ArrowLeft'); await p.waitForTimeout(700); const before = await Promise.all((await all.all()).map(val)), goals = await p.locator('main [data-state=done]').count()
      await away(p); ok(`${name}: stays where it was`, String(await Promise.all((await all.all()).map(val))) === String(before), before); ok(`${name}: goals stay`, (await p.locator('main [data-state=done]').count()) === goals, goals)
      await first.evaluate((e) => e.scrollIntoView({ block: 'center' })); ok(`${name}: shows the way again`, await p.locator('main [data-hint]').waitFor().then(() => true, () => false)); await out(p); ok(`${name}: also after leaving the lesson`, String(await Promise.all((await all.all()).map(val))) === String(before)); await p.context().close()
    }
    const s = await open('practice/simulators'); await s.locator('main a[href*="/simulators/"]').first().click(); const r = s.getByRole('slider'); await r.waitFor(); await r.focus(); for (let i = 0; i < 3; i++) await s.keyboard.press('ArrowUp'); const v = await val(r); await out(s); ok('simulator: stays where it was', (await val(r)) === v && v !== '0', v)
  },
  async goals() {
    const p = await open(B + 'how-a-photo-forms?step=4'), r = p.getByRole('slider'); const max = +(await r.getAttribute('max')); await r.focus(); for (let round = 0; round < 4 && !(await p.locator('main [data-news]').count()); round++) for (let v = 0; v <= max; v++) { await r.fill(String(v)); await p.waitForTimeout(560); if (await p.locator('main [data-news]').count()) break }
    ok('goals: met, and it is a success', (await p.locator('main [data-news=true]').count()) === 1); await away(p); ok('goals: still met', (await p.locator('main [data-all=true]').count()) === 1 && (await p.locator('main [data-news]').count()) === 1); ok('goals: no second success', await quiet(p)); ok('goals: moving on is open', await btn(p, 'ממשיכים').isEnabled())
  },
  async answers() {
    const p = await open(B + 'opening?step=1'); await pick(p, 'האור לא הגיע לחיישן'); await check(p); await p.locator('main [data-news=true]').waitFor(); const said = (await p.locator('main [data-news]').innerText()).slice(0, 25); await away(p); await calmBack(p, 'right answer', said); await out(p); await calmBack(p, 'right answer, after leaving', said); ok('it can go on', await btn(p, 'ממשיכים').isEnabled())
    const w = await open(B + 'how-a-photo-forms?step=5'); await w.locator('main label').nth(0).click(); await check(w); await btn(w, 'ניסיון נוסף').waitFor(); await away(w); ok('wrong answer: stays, with another try', (await btn(w, 'ניסיון נוסף').count()) === 1 && await w.evaluate(() => scrollY < 2)); await btn(w, 'ניסיון נוסף').click(); await w.locator('main label').nth(2).click(); await check(w); ok('the count of tries goes on', /התשובה היא/.test(await w.locator('main').innerText()))
    const c = await open(B + 'opening?step=5'); const s = c.getByRole('slider'), v0 = +(await s.inputValue()), max = +(await s.getAttribute('max')); for (let v = 0; v <= max && !(await c.locator('main [data-news]').count()); v++) { if (v === v0) continue; await s.fill(String(v)); await check(c); await c.waitForTimeout(200); if (await btn(c, 'ניסיון נוסף').count()) await btn(c, 'ניסיון נוסף').click() } const won = await s.inputValue(), text = (await c.locator('main [data-news]').innerText()).slice(0, 25); await away(c); await calmBack(c, 'fixed photo', text); ok('fixed photo: the slider and the photo stay', (await s.inputValue()) === won && (await c.locator('main [data-tone=right]').count()) === 1)
  },
  async pictures() {
    const p = await open(A + '7'); const choose = async () => { await p.locator('main [role=radiogroup] label').first().click(); await btn(p, 'בדקו תשובה').click(); await p.waitForTimeout(250) }; if (!(await p.locator('main [role=radiogroup]').count())) { ok('pictures: found', false, p.url()); return }
    await choose(); const mark = await p.locator('main [data-mark]').count(); await btn(p, 'לתמונה הבאה').click(); await p.waitForTimeout(200); ok('pictures: the next one is fresh', !(await p.locator('main [data-mark]').count())); await btn(p, 'לתמונה הקודמת').click(); await p.waitForTimeout(250); ok('pictures: the answer stays', mark > 0 && (await p.locator('main [data-mark]').count()) === mark); ok('pictures: no second success', await quiet(p)); await out(p); ok('pictures: also after leaving', (await p.locator('main [data-mark]').count()) === mark)
  },
  async quiz() {
    const p = await open('practice/quiz/sample', { settings: { mascot: 'full' } }); await p.locator('main label').nth(0).click(); await btn(p, 'לשאלה הבאה').click(); await out(p); ok('quiz: goes on from the same question', /שאלה 2 מתוך 3/.test(await p.locator('main').innerText())); for (let i = 1; i < 3; i++) { await p.locator('main label').nth(i).click(); await btn(p, i < 2 ? 'לשאלה הבאה' : 'לתוצאות').click() }
    const title = await p.locator('main h2').first().innerText(); await p.locator('[data-focus=score]').evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.locator('[data-focus=score][data-speaking=true]').waitFor(); ok('quiz: he looks at a new result', true); await out(p); ok('quiz: the result stays', (await p.locator('main h2').first().innerText()) === title, title); await p.locator('[data-focus=score]').evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(1200); ok('quiz: he stands there, without a second celebration', (await p.locator('[data-focus=score]').count()) === 1 && !(await p.locator('[data-focus=score][data-speaking=true]').count()), await p.locator('[data-focus=score] p').innerText()); ok('quiz: saved once', (await p.evaluate(() => JSON.parse(localStorage.getItem('focus-academy:v1')).quizResults.length)) === 1)
    await btn(p, 'לנסות שוב').click(); ok('quiz: another round starts empty', !(await p.locator('main input:checked').count()) && /שאלה 1 מתוך/.test(await p.locator('main').innerText()))
  },
  async end() {
    const p = await open(B + 'how-a-photo-forms?step=6', { settings: { mascot: 'full' } }); await btn(p, 'סיום השיעור').click(); await p.locator('main [data-news=true]').waitFor(); await p.locator('[data-focus=end][data-speaking=true]').waitFor(); ok('end: celebrated once', true); await p.goBack(); await at(p, 6); await p.goForward(); await p.waitForURL(/step=end/); await p.waitForTimeout(1200); ok('end: quiet the second time', await quiet(p) && (await p.locator('[data-focus=end]').count()) === 1 && !(await p.locator('[data-focus=end][data-speaking=true]').count())); await p.reload(); await p.locator('main [data-news]').waitFor(); ok('end: and after a reload', await quiet(p)); ok('end: one lesson is done', (await p.evaluate(() => JSON.parse(localStorage.getItem('focus-academy:v1')).completedLessons.length)) === 1)
  },
  async reset() {
    const p = await open(B + 'opening?step=1'); await pick(p, 'האור לא הגיע לחיישן'); await check(p); await p.locator('main [data-news=true]').waitFor(); await p.locator('nav[aria-label="אזורים"] a', { hasText: 'האזור' }).click(); await p.waitForURL(/\/me$/); await btn(p, 'איפוס ההתקדמות').first().click(); await p.locator('dialog').getByRole('button', { name: 'איפוס ההתקדמות' }).click(); await p.waitForTimeout(200); await p.goBack(); await p.waitForURL(/step=1/); await p.waitForTimeout(400); ok('reset: the answers of this visit go too', !(await p.locator('main [data-news]').count()) && !(await p.locator('main input:checked').count()))
  },
  async weight() {
    const p = await open(B + 'opening-or-time?step=2'), now = () => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length); await p.waitForTimeout(2500); const one = await now(); for (let i = 0; i < 6; i++) await away(p); await p.waitForTimeout(2500); const two = await now(); ok('ten visits run no more than one', two <= one + 1, `${one} / ${two}`); ok('one handle shows the way', (await p.locator('main [data-hint]').count()) <= 1)
    await p.locator('nav[aria-label="אזורים"] a', { hasText: 'האזור' }).click(); await p.waitForURL(/\/me$/); await p.waitForTimeout(1500); const idle = await p.evaluate(async () => { window.frames = 0; await new Promise((f) => setTimeout(f, 3000)); return [window.frames, document.getAnimations().filter((a) => a.playState === 'running' && !/breathe/.test(a.animationName ?? '')).length] }); ok('nothing is left running on another screen', idle[0] <= 2 && idle[1] === 0, idle.join())
    const q = await open(B + 'how-a-photo-forms?step=4'); await q.getByRole('slider').evaluate((e) => e.scrollIntoView({ block: 'center' })); await q.locator('main [data-hint]').waitFor(); await q.evaluate(() => { document.querySelector('main').style.paddingBottom = '150vh' }); await q.waitForTimeout(300); await q.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await q.waitForTimeout(700); ok('out of sight the handle rests', !(await q.locator('main [data-hint]').count()), await q.evaluate(() => [scrollY, document.querySelector('main [data-hint]')?.getBoundingClientRect().top].join())); await q.getByRole('slider').evaluate((e) => e.scrollIntoView({ block: 'center' })); ok('and goes on when it is back', await q.locator('main [data-hint]').waitFor().then(() => true, () => false))
    ok('the kind of motion', (await q.locator('main [data-hint]').getAttribute('data-hint')) === 'still' === CALM)
  },
}
const names = process.env.ONLY?.split(',') ?? Object.keys(T)
await Promise.all([0, 1, 2].map(async (lane) => { for (const [i, n] of names.entries()) if (i % 3 === lane) { try { await T[n]() } catch (e) { ok(n, false, String(e).slice(0, 400)) } } }))
await b.close(); console.log(fail ? `${fail} failed` : 'all passed')
