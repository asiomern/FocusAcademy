// The four levels, 18 chapters and 72 lessons: what is ready and what is not, counting, old links, covers, the accordion.
// node tests/course.mjs <url> [w] [h] [scale]   (WK=1 for WebKit)
import { readFileSync } from 'fs'
import { chromium, webkit } from 'playwright-core'
import { chapters, levels, written } from './screens.mjs'
const [, , U, w = 390, h = 844, scale = 1] = process.argv
const b = process.env.WK ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' }); let bad = 0
const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', t, v ? '' : x) }
const open = async (state = {}, extra = {}) => { const c = await b.newContext({ viewport: { width: +w, height: +h }, ...(+w < 800 ? { hasTouch: true } : {}), ...extra }); await c.addInitScript((s) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify(s)) }, { met: true, seenFilms: ['basics/how-a-photo-forms'], completedLessons: [], ...state, settings: { textScale: +scale } }); if (process.env.WK) await c.addInitScript(() => { document.startViewTransition = undefined }) // the Windows build of WebKit crashes on view transitions, also before this version
  const p = await c.newPage(); p.setDefaultTimeout(20000); p.got = []; p.errs = []; p.on('pageerror', (e) => /Cannot load blob/.test(e) || p.errs.push(String(e).slice(0, 90))); p.on('response', (r) => /images\//.test(r.url()) && p.got.push([r.status(), r.url().split('/').pop()])); return p }
// "Cannot load blob": WebKit reports a picture of Focus whose page was left while it was still being read.
const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('focus-academy:v1')))
const go = async (p, at) => { await p.goto(U + at, { timeout: 25000 }); await p.locator('main h1').first().waitFor() }
const cards = (p) => p.locator('main li a:visible').evaluateAll((l) => l.map((a) => ({ path: a.pathname.split('/course/')[1], title: a.querySelector('h3').textContent, text: a.textContent, drawn: !!a.querySelector('[data-cover=drawn]'), img: a.querySelector('img')?.src ?? '' })))
const covers = [...readFileSync(new URL('../src/content/covers.ts', import.meta.url), 'utf8').matchAll(/^ {2}'?([a-z0-9/-]+)'?: \{/gm)].map((m) => m[1])
const basics = Object.keys(written).slice(0, 4), done = (list) => ({ completedLessons: list })
// Every address the app had before the course grew
const before = { basics: 'how-a-photo-forms opening time opening-or-time light', aperture: 'f-numbers f-compare depth distance depth-aperture what-is-aperture', shutter: 'shutter-speed freeze trails stability', iso: 'what-is-iso noise', exposure: 'three-checks triangle light', 'in-camera': 'grip first-photo choose-aperture choose-shutter set-iso', focus: 'af-modes eye-af manual', composition: 'thirds leading-lines negative-space', portrait: 'portrait-light portrait-distance portrait-settings portrait-direct' }
const T = {
  async structure() {
    const p = await open(), found = []; for (const l of levels) { await go(p, 'course?level=' + l); await p.waitForTimeout(500); const c = await cards(p); found.push(...c); ok(`level ${l}: chapters`, c.length === { zero: 5, basic: 5, eye: 4, field: 4 }[l], c.length); ok(`level ${l}: covers`, c.every((x) => x.drawn === !covers.includes(x.path)), c.map((x) => x.path + x.drawn).join()) }
    ok('18 chapters in order', found.map((x) => x.path).join() === chapters.join(), found.map((x) => x.path).join())
    const all = []; for (const c of chapters) { await go(p, 'course/' + c); all.push(...await cards(p)) }
    const extra = all.filter((x) => ['aperture/what-is-aperture', 'exposure/light', 'focus/manual'].includes(x.path)); ok('72 lessons, and three beside them', all.length === 75 && extra.length === 3 && new Set(all.map((x) => x.path)).size === 75, all.length)
    ok('ready lessons are not marked as planned, and all others are', all.every((x) => x.text.includes('בהכנה') === !(x.path in written)), all.filter((x) => x.text.includes('בהכנה') === (x.path in written)).map((x) => x.path).join())
    ok('a lesson with its own cover shows it', all.every((x) => !covers.includes(x.path) || x.img.includes('cover-' + x.path.replace('/', '-'))))
    console.log(`     drawn covers: ${all.filter((x) => x.drawn).length} lessons, ${found.filter((x) => x.drawn).length} chapters`)
    const odd = []; for (const x of all.filter((x) => !(x.path in written))) { await go(p, 'course/' + x.path); if (!(await p.getByText('עוד לא נכתב').count()) || (await p.locator('h1').innerText()) !== x.title || await p.getByRole('button', { name: /הושלם/ }).count()) odd.push(x.path) }
    ok('every planned lesson says so and cannot be finished', !odd.length, odd.join()); ok('no missing pictures, no errors', !p.errs.length && p.got.every(([s]) => s < 400), p.errs.join() + p.got.filter(([s]) => s >= 400)); ok('nothing was marked as finished on the way', !(await st(p)).completedLessons.length)
  },
  async links() {
    const p = await open(done(['basics/light'])), odd = [], list = Object.entries(before).flatMap(([c, l]) => l.split(' ').map((x) => `${c}/${x}`)); for (const x of list) { await go(p, 'course/' + x); if (await p.getByText('הדף לא נמצא').count()) odd.push(x) }
    ok(`${list.length} old addresses open`, !odd.length, odd.join()); await go(p, 'course/in-camera/choose-aperture'); ok('a moved lesson opens at its new address', p.url().endsWith('/course/modes/aperture-priority')); await go(p, 'course/nothing/here'); ok('a wrong address still says so', await p.getByText('הדף לא נמצא').count() === 1)
    const s = await st(p); ok('old links finish nothing', s.completedLessons.join() === 'basics/light'); await go(p, 'course/exposure'); ok('a sample that was finished does not finish the new lesson', await p.locator('main li a').filter({ hasText: 'הושלם' }).count() === 1 && await p.locator('main li a', { hasText: 'מהי חשיפה' }).getByText('הושלם').count() === 0)
    for (const x of ['course?level=advanced', 'course?level=zero', 'course?level=basic']) await go(p, x); ok('old level addresses', !p.errs.length, p.errs.join())
  },
  async counting() {
    const text = async (p, at) => { await go(p, at); return (await p.locator('main').innerText()).replace(/\s+/g, ' ') }
    let p = await open(), t = await text(p, 'me'); ok('fresh: counted by level, ready and planned apart', t.includes('4 מוכנים, 16 בהכנה') && t.includes('0/20') && t.includes('0/16') && !t.includes('34'))
    p = await open(done([...basics, 'aperture/what-is-aperture', 'basics/light'])); t = await text(p, 'me'); ok('all six finished lessons are counted', t.includes('הושלמו 6 שיעורים') && t.includes('4/20') && t.includes('„צמצם ועומק שדה”, „אור הופך לתמונה”'), t.slice(0, 400)); t = await text(p, ''); ok('home says the same', t.includes('הושלמו 6 שיעורים') && t.includes('4 מתוך 20'))
    t = await text(p, 'course'); ok('course: level one', t.includes('5 פרקים, 20 שיעורים') && t.includes('4 מוכנים, 16 בהכנה') && t.includes('הושלמו 4 שיעורים')); t = await text(p, 'course/basics'); ok('a finished chapter', t.includes('הושלמו 4 מתוך 4 שיעורים.'))
    t = await text(p, 'course/aperture'); ok('a planned chapter with one ready lesson', t.includes('4 שיעורים בהכנה.') && t.includes('שיעור מוכן אחד')); p = await open(done(['aperture/what-is-aperture'])); t = await text(p, 'me'); ok('only the deep lesson: still counted', t.includes('הושלם שיעור אחד'))
  },
  async next() {
    const pick = async (s) => { const p = await open(s); await go(p, ''); return p.locator('section[aria-labelledby=hello]').innerText() }
    ok('starts at the first lesson', (await pick({})).includes('איך נוצרת תמונה?')); ok('then the next in turn', (await pick({ ...done(basics.slice(0, 2)), lastLesson: { chapterId: 'basics', lessonId: 'opening' } })).includes('זמן קצר וזמן ארוך')); ok('goes back to one that was skipped', (await pick({ ...done(basics.slice(1)), lastLesson: { chapterId: 'basics', lessonId: 'opening-or-time' } })).includes('איך נוצרת תמונה?'))
    ok('after the path: the deep lesson, as an option', /צמצם ועומק שדה[\s\S]*להמשיך/.test(await pick(done(basics)))); ok('nothing left: an offer to repeat', (await pick(done([...basics, 'aperture/what-is-aperture']))).includes('לחזור על השיעור')); ok('never a planned lesson', !(await pick({ ...done(basics), lastLesson: { chapterId: 'focus', lessonId: 'af-modes' } })).includes('מיקוד'))
  },
  async accordion() {
    const heads = (p) => p.locator('main h2 button[aria-expanded]'), state = (p) => heads(p).evaluateAll((l) => l.map((x) => +(x.getAttribute('aria-expanded') === 'true')).join('')), p = await open(); await go(p, 'course'); await p.waitForTimeout(600)
    ok('four levels, all closed', (await state(p)) === '0000'); ok('no covers asked for while closed', !p.got.some(([, x]) => x.startsWith('cover'))); ok('closed chapters cannot be reached', await p.locator('main li a').first().evaluate((e) => getComputedStyle(e).visibility === 'hidden' && !!e.closest('[inert]')))
    await heads(p).nth(0).click(); await p.waitForTimeout(600); ok('opens', (await state(p)) === '1000'); await heads(p).nth(2).scrollIntoViewIfNeeded(); await heads(p).nth(2).click(); await p.waitForTimeout(800); const y = await heads(p).nth(2).evaluate((e) => e.getBoundingClientRect().top); ok('one at a time, and the pressed one stays on screen', (await state(p)) === '0010' && y >= 0 && y < +h - 80, y); await heads(p).nth(2).click(); await p.waitForTimeout(600); ok('closes again', (await state(p)) === '0000')
    await heads(p).nth(0).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(500); ok('keyboard opens', (await state(p)) === '1000'); if (!process.env.WK) { await p.keyboard.press('Tab'); ok('tab goes into the level', await p.evaluate(() => document.activeElement.matches('main li a'))) }
    await p.goto(U + 'course?level=eye'); await p.waitForTimeout(500); await p.locator('a[href$="/course/viewpoint"]').click(); await p.waitForURL('**/course/viewpoint'); await p.waitForTimeout(600); await p.locator('header a', { hasText: 'מסלול הלימוד' }).first().click(); await p.waitForTimeout(900); ok('back from a chapter: its level open, the chapter in view', (await state(p)) === '0010' && await p.locator('a[href$="/course/viewpoint"]').evaluate((e) => { const r = e.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 60 }))
    await p.locator('nav a', { hasText: 'מסלול' }).click(); await p.waitForTimeout(500); ok('the tab starts over: closed', (await state(p)) === '0000')
  },
}
await Promise.all(Object.entries(T).filter(([n]) => !process.env.ONLY || process.env.ONLY.split(',').includes(n) !== (process.env.NOT === '1')).map(([n, f]) => f().catch((e) => ok(n, false, String(e).slice(0, 300))))); console.log('failures', bad); await b.close()
