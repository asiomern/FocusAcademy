// node fit.mjs <url> <chrome|webkit> [insets] : every screen at the heights of real phones with browser bars. Compares what can be SEEN with what can be scrolled, both arrows, and the elastic lock.
import { chromium, webkit } from 'playwright-core'
import { screens as addresses, written } from './screens.mjs'
import { probe } from './probe.mjs'
const [, , U, which = 'chrome', insets] = process.argv
const b = which === 'webkit' ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' })
const screens = ['WELCOME', ...addresses, ...Object.keys(written).map((l) => `course/${l}?step=end`)]
const all = [[320, 568, 1], [375, 553, 1], [360, 640, 1], [390, 664, 1], [390, 750, 1], [412, 784, 1], [430, 740, 1], [430, 932, 1], [390, 664, 1.3], [430, 932, 1.15], [820, 1106, 1], [1280, 720, 1]]
const [part, parts] = (process.env.PART ?? '1/1').split('/').map(Number), sizes = all.slice(Math.floor((all.length * (part - 1)) / parts), Math.floor((all.length * part) / parts)) // PART=2/4: the second quarter
let bad = 0, still = 0, long = 0; const rows = new Map()
const fail = (at, size, what) => { bad++; const k = `${at || 'home'} | ${what.replace(/-?\d+/g, '#')}`; rows.set(k, [...(rows.get(k) ?? []), `${size}: ${what.match(/-?\d+/g) ?? ''}`]) }
const work = async (list) => {
  for (const met of [true]) {
    const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, ...(which === 'webkit' ? {} : { isMobile: true }) })
    const p = await c.newPage()
    if (insets && which !== 'webkit') { const s = await c.newCDPSession(p); await s.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, topMax: 47, bottom: 34, bottomMax: 34 } }) }
    for (const at of list) {
      for (const [W, H, scale] of sizes) {
        const size = `${W}x${H}${scale > 1 ? '@' + scale : ''}`
        let resized = false; await p.setViewportSize({ width: W, height: H })
        if (W === 320 || scale !== sizes[sizes.findIndex((s) => s[0] === W && s[1] === H && s[2] === scale) - 1]?.[2]) {
          await p.goto(U + 'favicon.svg'); await p.evaluate(([m, s]) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('focus-academy:v1', JSON.stringify({ met: m, seenFilms: ['basics/how-a-photo-forms'], settings: { textScale: s } })) }, [at !== 'WELCOME', scale])
          await p.goto(U + (at === 'WELCOME' ? '' : at)); await p.waitForSelector('[data-more]', { state: 'attached' }); await p.waitForTimeout(500)
        } else { resized = true; await p.waitForTimeout(260) }
        let r = await p.evaluate(probe, process.env.LOCK !== '0'); for (let i = 0; resized && r.out.length && i < 10; i++) { await p.waitForTimeout(150); r = await p.evaluate(probe, process.env.LOCK !== '0') } // a window that was just resized may need a moment on a busy computer. A screen that was just opened may not.
        r.can > 0 ? long++ : still++; r.out.forEach((x) => fail(at, size, x))
      }
    }
    await c.close()
  }
}
const n = 6; await Promise.all(Array.from({ length: n }, (_, k) => work(screens.filter((_, i) => i % n === k))))
for (const [k, v] of rows) console.log(k, '\n     ', v.join('  '))
console.log(`${which}${insets ? ' insets' : ''}: ${screens.length} screens x ${sizes.length} sizes, ${still} still, ${long} long, ${bad} failures`); await b.close()
