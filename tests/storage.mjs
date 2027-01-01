// What is saved: several tabs, damaged data, clearing and going back a version. Test data only, in browser profiles of its own.
// node tests/storage.mjs <url> [url of an older build]
import { chromium } from 'playwright-core'
const [, , U, OLD] = process.argv, b = await chromium.launch({ channel: 'chrome' }), KEY = 'focus-academy:v1'; let bad = 0
const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v ? '' : x) }
const full = { name: 'דנה', met: true, cameraId: 'sony-a7iii', lensId: 'sony-fe-85-14-gm', completedLessons: ['basics/how-a-photo-forms', 'aperture/what-is-aperture', 'basics/light'], lessonSteps: { 'basics/how-a-photo-forms': 0, 'basics/opening': 2 }, seenFilms: ['basics/how-a-photo-forms'], lastLesson: { chapterId: 'basics', lessonId: 'opening' }, quizResults: [{ quizId: 'basics-quiz', correct: 5, total: 6, at: 1767000000000 }], completedMissions: ['soft-background'], settings: { textScale: 1.15, reduceMotion: true, mascot: 'less' } }
const profile = async (saved, before) => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); if (before) await c.addInitScript(before); if (saved !== undefined) { const p = await c.newPage(); await p.goto(U + 'favicon.svg'); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, typeof saved === 'string' ? saved : JSON.stringify(saved)]); await p.close() } return c }
const tab = async (c, path, base = U) => { const p = await c.newPage(); p.errs = []; p.setDefaultTimeout(8000); p.on('pageerror', (e) => p.errs.push(String(e).slice(0, 120))); await p.goto(base + path); await p.locator('main').waitFor(); await p.waitForTimeout(300); return p }
const st = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY), same = (a, c) => JSON.stringify(a) === JSON.stringify(c)
const mission = (p, i) => p.locator('main ul > li').filter({ has: p.locator('h2') }).nth(i).getByRole('button'), pause = (p, t = 250) => p.waitForTimeout(t)
const T = {
  async 'saved data opens unchanged'() {
    const c = await profile(full), p = await tab(c, ''); for (const x of ['me', 'course?level=zero', 'practice/quizzes', 'course/basics']) await p.goto(U + x)
    await pause(p); ok('nothing changed by looking around', same(await st(p), full), JSON.stringify(await st(p))); await p.goto(U + 'course/basics/opening'); await p.waitForURL('**step=3'); ok('continues at the same step', true)
    const q = await tab(c, 'me'); ok('name, quiz and settings shown', (await q.getByLabel('השם שלי').inputValue()) === 'דנה' && await q.getByText('5 מתוך 6 נכונות').count() === 1 && (await q.evaluate(() => document.documentElement.style.getPropertyValue('--text-scale'))) === '1.15')
  },
  async 'two tabs'() {
    const c = await profile({ ...full, completedMissions: [] }), a = await tab(c, 'practice/missions'), d = await tab(c, 'practice/missions'), e = await tab(c, 'me'), f = await tab(c, 'course/basics/time?step=2')
    await mission(a, 0).click(); await pause(a); ok('the other tab sees it at once', await d.getByText('המשימה הושלמה').count() === 1)
    await mission(d, 1).click(); await e.getByLabel('השם שלי').fill('נועה'); await e.getByText('גדול מאוד', { exact: true }).evaluate((x) => x.click()); await f.getByRole('button', { name: 'לדלג בינתיים' }).evaluate((x) => x.click()); await pause(f)
    const s = await st(a); ok('both missions kept', same([...s.completedMissions].sort(), ['night-lights', 'soft-background']), s.completedMissions.join()); ok('name, setting and step from three more tabs kept', s.name === 'נועה' && s.settings.textScale === 1.3 && s.settings.mascot === 'less' && s.lessonSteps['basics/time'] === 2 && s.lessonSteps['basics/opening'] === 2, JSON.stringify(s))
    ok('everything from before kept', same(s.completedLessons, full.completedLessons) && same(s.quizResults, full.quizResults))
  },
  async 'two tabs pressed together'() {
    const c = await profile({ ...full, completedMissions: [] }), a = await tab(c, 'practice/missions'), d = await tab(c, 'me'); let lost = 0
    for (let i = 0; i < 60; i++) { const size = ['רגיל', 'גדול מאוד'][i % 2]; await Promise.all([mission(a, 0).evaluate((x) => x.click()), d.getByText(size, { exact: true }).evaluate((x) => x.click())]); await pause(a, 120); const s = await st(a); if (s.completedMissions.length !== (i + 1) % 2 || s.settings.textScale !== [1, 1.3][i % 2]) lost++ }
    ok('60 rounds, nothing lost', lost === 0, lost + ' lost')
  },
  async 'finishing in two tabs'() {
    const c = await profile({ ...full, completedLessons: [] }), a = await tab(c, 'course/basics/opening?step=6'), d = await tab(c, 'course/basics/time?step=6')
    await a.getByRole('button', { name: 'סיום השיעור' }).click(); await d.getByRole('button', { name: 'סיום השיעור' }).click(); await pause(d); ok('both lessons finished', same([...(await st(a)).completedLessons].sort(), ['basics/opening', 'basics/time']))
  },
  async 'reset stays a reset'() {
    const c = await profile(full), a = await tab(c, 'me'), d = await tab(c, 'practice/missions'); await a.evaluate(() => localStorage.setItem('focus-academy:damaged', 'x'))
    await a.getByRole('button', { name: 'איפוס ההתקדמות' }).click(); await a.locator('dialog').getByRole('button', { name: 'איפוס ההתקדמות' }).click(); await pause(a); ok('the other tab shows the reset', !(await d.getByText('המשימה הושלמה').count()))
    await mission(d, 1).click(); await pause(d); const s = await st(d); ok('nothing comes back after it', !s.completedLessons.length && !s.quizResults.length && same(s.completedMissions, ['night-lights']) && !s.lastLesson && !Object.keys(s.lessonSteps).length, JSON.stringify(s)); ok('name and settings survive a reset', s.name === 'דנה' && same(s.settings, full.settings)); ok('the damaged copy is gone too', await a.evaluate(() => localStorage.getItem('focus-academy:damaged')) === null)
  },
  async 'browser data cleared while open'() {
    const c = await profile(full), a = await tab(c, 'practice/missions'), d = await tab(c, 'me'); await d.evaluate(() => localStorage.clear()); await mission(a, 1).click(); await pause(a); const s = await st(a); ok('cleared data does not come back', !s.completedLessons.length && s.name === '' && same(s.completedMissions, ['night-lights']), JSON.stringify(s))
  },
  async 'damaged data'() {
    const broken = { completedLessons: [null, 5, {}, 'text', ['basics/opening', 7, null]], lessonSteps: [null, [], 'x', { 'basics/opening': 'a', 'basics/time': 2 }, { 'basics/opening': -4 }], quizResults: [null, {}, [null, 3, { quizId: 1 }, full.quizResults[0]], [{ ...full.quizResults[0], at: 'x' }], [{ ...full.quizResults[0], at: 1e300 }]], completedMissions: [null, 0], seenFilms: [null, true], lastLesson: ['x', 4, {}, { chapterId: 1, lessonId: null }], settings: [null, [], 'x', { textScale: 'big', mascot: 'cat', reduceMotion: 1 }, { textScale: 90 }], name: [null, 4, {}], met: [null, 'x'], cameraId: [null, 'gone'], lensId: [null, {}] }
    const cases = [...Object.entries(broken).flatMap(([k, all]) => all.map((v) => [k, v])), ['*', '{"met":tr'], ['*', ''], ['*', '[]'], ['*', '"x"'], ['*', 'null'], ['*', '7']]
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), pool = await Promise.all([0, 1, 2, 3].map(() => b.newContext({ viewport: { width: 390, height: 844 } }).then((x) => x.newPage()))); await c.close()
    const wrong = []; await Promise.all(pool.map(async (p, n) => { let errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 80)))
      for (const [k, v] of cases.filter((_, i) => i % pool.length === n)) {
        const text = k === '*' ? v : JSON.stringify({ ...full, [k]: v }); errs = []; await p.goto(U + 'favicon.svg'); await p.evaluate(([key, t]) => { localStorage.clear(); localStorage.setItem(key, t) }, [KEY, text])
        for (const x of ['', 'me', 'practice/missions', 'course/basics/opening']) { await p.goto(U + x); await p.locator('main').waitFor({ timeout: 4000 }).catch(() => errs.push('no screen')); if (await p.getByText('המסך לא נטען').count()) errs.push('crash screen at ' + x) }
        const s = await st(p), kept = k === '*' || Object.keys(full).filter((f) => ![k, 'lastLesson', 'lessonSteps'].includes(f)).every((f) => same(s[f], full[f])); const copy = await p.evaluate(() => localStorage.getItem('focus-academy:damaged'))
        if (errs.length || !kept || (copy !== text && v !== 'gone')) wrong.push(JSON.stringify([k, v, errs, kept, copy === text]).slice(0, 220))
      } }))
    ok(`${cases.length} kinds of damage: opens, keeps the rest, keeps a copy`, !wrong.length, '\n' + wrong.join('\n'))
    const q = await tab(await profile({ ...full, completedLessons: ['basics/opening', 7], quizResults: [null, full.quizResults[0]] }), 'practice/missions'); await mission(q, 1).click(); const s = await st(q); ok('good items inside a damaged list are kept', same(s.completedLessons, ['basics/opening']) && same(s.quizResults, full.quizResults))
  },
  async 'unknown fields'() { const c = await profile({ ...full, later: { a: 1 }, settings: { ...full.settings, guidance: 'x' } }), p = await tab(c, 'practice/missions'); await mission(p, 1).click(); const s = await st(p); ok('fields from a later version are kept', same(s.later, { a: 1 }) && s.settings.guidance === 'x' && await p.evaluate(() => localStorage.getItem('focus-academy:damaged')) === null) },
  async 'no storage'() { for (const [n, f] of [['blocked', () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } })], ['full', () => { Storage.prototype.setItem = () => { throw new Error('full') } }]]) { const c = await profile(undefined, f), p = await tab(c, 'practice/missions'); await mission(p, 0).click(); await mission(p, 1).click(); await pause(p); ok(`storage ${n}: works for this visit`, await p.getByText('המשימה הושלמה').count() === 2 && !p.errs.length, p.errs.join()) } },
  async 'an older version'() {
    if (!OLD) return console.log('SKIP older build: no address given')
    // Two addresses do not share what is saved, so it is carried from one to the other.
    const c = await b.newContext({ viewport: { width: 390, height: 844 } })
    const put = async (base, text) => { const p = await c.newPage(); p.setDefaultTimeout(8000); await p.goto(base + 'favicon.svg'); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, text]); return p }, raw = (p) => p.evaluate((k) => localStorage.getItem(k), KEY)
    let p = await put(U, JSON.stringify(full)); await p.goto(U + 'practice/missions'); await mission(p, 1).click(); const mine = await raw(p)
    p = await put(OLD, mine); for (const x of ['', 'me', 'course?level=zero', 'practice/quizzes']) { await p.goto(OLD + x); await p.locator('main').waitFor() } ok('the older app reads it all and changes nothing', (await raw(p)) === mine)
    await p.goto(OLD + 'course/basics/opening'); await p.waitForURL('**step=3'); await p.goto(OLD + 'course/basics/time?step=4'); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).lessonSteps['basics/time'] === 3, KEY); const back = await raw(p)
    p = await put(U, back); await p.goto(U + 'me'); await p.locator('main').waitFor(); ok('and forward again, unchanged', (await raw(p)) === back && same((await st(p)).completedLessons, full.completedLessons))
  },
  async 'an offer to bring back'() {
    const kept = { completedLessons: ['aperture/f-numbers'], completedMissions: ['night-lights', 'x'], quizResults: [], lessonSteps: {} }, size = { width: 320, height: 640 }
    for (const button of ['להחזיר את ההתקדמות', 'להשאיר כמו עכשיו']) for (const at of ['', 'me']) {
      const c = await profile({ ...full, settings: { ...full.settings, textScale: 1.3 } }), p = await tab(c, 'practice/missions'); await mission(p, 1).click(); await pause(p, 400); await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), kept: v })), ['focus-academy:copy', kept])
      await p.setViewportSize(size); await p.goto(U + at); const go = p.getByRole('button', { name: button }); await go.waitFor(); const look = await p.locator('[aria-labelledby=take-back]').evaluate((e) => ({ text: e.innerText, wide: document.documentElement.scrollWidth > innerWidth, tap: Math.min(...[...e.querySelectorAll('button')].map((x) => x.getBoundingClientRect().height)) })); if (process.env.SHOTS) await p.locator('[aria-labelledby=take-back]').screenshot({ path: `${process.env.SHOTS}/offer-${at || 'home'}.png` })
      await go.focus(); await p.keyboard.press('Enter'); await go.waitFor({ state: 'detached' }); const s = await st(p), back = button.startsWith('להחזיר '); ok(`${at || 'home'}, ${button}`, look.text.includes('שיעור אחד ו') && !look.wide && look.tap >= 44 && s.completedLessons.includes('aperture/f-numbers') === back && s.completedLessons.length === 3 + back && (await tab(c, 'me')).errs.length === 0 && !(await p.evaluate(() => JSON.parse(localStorage.getItem('focus-academy:copy')).kept)), JSON.stringify([look, s.completedLessons]))
    }
  },
  async 'the published version open beside this one'() {
    if (!OLD) return console.log('SKIP older tab: no address given')
    // The same address for both, as on the day of publishing. One tab gets the older files.
    const beside = async (c, path) => { const p = await c.newPage(); p.setDefaultTimeout(8000); await p.route(U + '**', async (r) => r.fulfill({ response: await r.fetch({ url: OLD + r.request().url().slice(U.length) }) })); await p.goto(U + path); await p.locator('main').waitFor(); await pause(p, 400); return p }
    const again = async () => { const c = await profile({ ...full, completedMissions: [] }), old = await beside(c, 'practice/missions'), p = await tab(c, 'course/basics/time?step=6'); await p.getByRole('button', { name: 'סיום השיעור' }).click(); await pause(p); return { c, old, p } }
    { const { c, old, p } = await again(); ok('the old files are really the older version', !(await old.evaluate(() => [...document.scripts].map((s) => s.src).join())).includes(await p.evaluate(() => [...document.scripts].map((s) => s.src).join())))
      await mission(old, 1).click(); await pause(p, 400); const s = await st(p); ok('finished here, then pressed there: both are kept', s.completedLessons.includes('basics/time') && s.completedLessons.length === 4 && same(s.completedMissions, ['night-lights']) && same(s.quizResults, full.quizResults) && s.name === 'דנה' && same(s.settings, full.settings), JSON.stringify(s)) }
    { const { c, old, p } = await again(); await p.close(); await mission(old, 1).click(); await pause(old); ok('   this one was closed: the older one has written over', !(await st(old)).completedLessons.includes('basics/time')); const q = await tab(c, 'me'); ok('   and it is back when this one opens', (await st(q)).completedLessons.includes('basics/time') && !(await q.getByText('נשמרה כאן התקדמות נוספת').count())) }
    { const { old, p } = await again(); await old.locator('header nav a', { hasText: 'האזור שלי' }).click(); await old.getByRole('button', { name: 'איפוס ההתקדמות' }).click(); await old.locator('dialog').getByRole('button', { name: 'איפוס ההתקדמות' }).click(); await pause(p, 400); const s = await st(p); ok('a reset there stands', !s.completedLessons.length && !s.quizResults.length, JSON.stringify(s)); await p.goto(U); ok('   and what it did not know is offered', await p.getByText('נשמרה כאן התקדמות נוספת').count() === 1) }
    { const { old, p } = await again(); await p.goto(U + 'me'); await p.getByRole('button', { name: 'איפוס ההתקדמות' }).click(); await p.locator('dialog').getByRole('button', { name: 'איפוס ההתקדמות' }).click(); await pause(p, 500); await mission(old, 1).click(); await pause(p, 400); const s = await st(p); ok('a reset here is not undone by the older one', !s.completedLessons.length && !s.quizResults.length && same(s.completedMissions, ['night-lights']), JSON.stringify(s)) }
  },
}
const queue = Object.entries(T); await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) { const [n, f] = queue.shift(); await f().catch((e) => ok(n, false, String(e).slice(0, 300))) } })); console.log('failures', bad); await b.close()
