// node sway.mjs <url> <w> <h> <scale>   (WK=1 for WebKit, CALM=1 for reduced motion). Every handle that can be dragged sways without a pause until it is touched, and again on the next visit.
import { chromium, webkit } from 'playwright-core'
const U = process.argv[2], W = +(process.argv[3] ?? 390), H = +(process.argv[4] ?? 664), scale = +(process.argv[5] ?? 1), CALM = Boolean(process.env.CALM), LONG = 31_000
const b = process.env.WK ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' }); let fail = 0
const ok = (t, v, x = '') => { if (!v) fail++; console.log(v ? 'PASS' : 'FAIL', t, x) }
const A = 'course/aperture/what-is-aperture?step=', B = 'course/basics/'
const PLACES = [['home ring', ''], ['simulator', 'practice/simulators/aperture'], ['one slider', B + 'how-a-photo-forms?step=4'], ['two sliders', B + 'opening-or-time?step=2'], ['lesson ring', A + '2'], ['compare', A + '1'], ['question', B + 'opening?step=5']]
/** Every handle on the screen at once: how far from its middle, the longest time it stood still, and whether any value changed. */
const watch = (p, ms) => p.evaluate(async (ms) => {
  const all = [...document.querySelectorAll('main [role=slider], main input[type=range]')].map((el) => ({ el, root: el.matches('[role=slider]') ? el : el.parentElement })), val = (e) => e.getAttribute('aria-valuenow') ?? e.value
  const list = all.map(({ el, root }) => ({ el, root, knob: root.querySelector('[class*=sway]'), v: val(el), lo: 1e9, hi: -1e9, last: undefined, since: performance.now(), rest: 0, same: true }))
  // A busy computer draws fewer frames, and then nothing on the page can move.
  const start = performance.now(); let before = start, slow = 0, going = true; requestAnimationFrame(function tick() { const now = performance.now(); slow = Math.max(slow, now - before); before = now; if (going) requestAnimationFrame(tick) })
  while (performance.now() - start < ms) {
    await new Promise((f) => setTimeout(f, 30)); const now = performance.now()
    for (const k of list) { const x = new DOMMatrix(getComputedStyle(k.knob).transform).m41; k.lo = Math.min(k.lo, x); k.hi = Math.max(k.hi, x); if (k.last === undefined || Math.abs(x - k.last) > 0.04) { k.last = x; k.since = now } k.rest = Math.max(k.rest, now - k.since); k.same &&= val(k.el) === k.v }
  }
  going = false
  return { slow, list: list.map((k) => ({ on: k.root.dataset.hint ?? 'off', lo: +k.lo.toFixed(2), hi: +k.hi.toFixed(2), rest: Math.round(k.rest), same: k.same })) }
}, ms)
const moves = ({ slow, list }) => list.length > 0 && list.every((k) => k.same && k.on === 'on' && (CALM ? k.lo === 0 && k.hi === 0 : k.lo <= -3 && k.lo >= -5 && k.hi >= 3 && k.hi <= 5 && k.rest < 400 + slow))
const still = ({ list }) => list.every((k) => k.on === 'off' && k.lo === 0 && k.hi === 0), say = (r) => `frames ${Math.round(r.slow)} ` + r.list.map((k) => `${k.on} ${k.lo}..${k.hi} rest ${k.rest}`).join(' | ')
const nav = (p, text) => p.locator('nav[aria-label="אזורים"] a', { hasText: text }).click()
const ready = async (p, path) => { await p.locator('main [data-hint]').first().waitFor(); if (!path && !CALM) await p.waitForTimeout(500) }
await Promise.all(PLACES.map(async ([name, path]) => {
  try {
    const c = await b.newContext({ viewport: { width: W, height: H }, ...(W < 800 ? { isMobile: !process.env.WK || undefined, hasTouch: true } : {}) })
    await c.addInitScript((s) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify(s)) }, { met: true, seenFilms: ['basics/how-a-photo-forms'], settings: { textScale: scale, reduceMotion: CALM, mascot: 'off' } })
    if (process.env.WK) await c.addInitScript(() => { delete Document.prototype.startViewTransition })
    const p = await c.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => /access control|Viewport size/.test(e) || ok('page error', false, String(e))); await p.goto(U + path); await ready(p, path)
    const long = await watch(p, LONG); ok(`${name}: 30 seconds without a touch`, moves(long), say(long))
    if (name === 'two sliders' || name === 'question') ok(`${name}: every handle moves alike`, new Set(long.list.map((k) => k.on)).size === 1)
    // A touch in the middle of the handle, without moving it.
    const all = p.locator('main [role=slider], main input[type=range]')
    for (const el of await all.all()) { await el.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); const q = await el.evaluate((e) => { const r = (e.parentElement.querySelector(':scope > b, :scope > div > i') ?? e).getBoundingClientRect(), x = e.matches('[role=slider]') ? e.getBoundingClientRect() : r; return { x: x.x + x.width / 2, y: x.y + x.height / 2 } }); if (W < 800 && !process.env.WK) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y) }
    await p.waitForTimeout(300); const after = await watch(p, 5000); ok(`${name}: quiet after a touch`, still(after), say(after))
    for (let i = 0; i < 4; i++) {
      await nav(p, 'האזור'); await p.waitForURL(/\/me$/); await p.waitForTimeout(250); await p.goBack(); await ready(p, path); if (!path && !CALM) await p.waitForTimeout(2800); const r = await watch(p, i === 3 ? 6000 : 2700); ok(`${name}: starts again, return ${i + 1}`, moves(r), say(r))
      if (i < 2) { const el = all.first(); await el.focus(); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); ok(`${name}: a key stops it too`, (await p.locator('main [data-hint]').count()) === (await all.count()) - 1) }
    }
    await c.close()
  } catch (e) { ok(name, false, String(e).slice(0, 300)) }
}))
await b.close(); console.log(fail ? `${fail} failed` : 'all passed')
