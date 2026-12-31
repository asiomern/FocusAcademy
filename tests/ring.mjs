// The aperture ring at home and in the simulator: keyboard, drag both ways, and that the picture really changes.
// node tests/ring.mjs <url> <folder for pictures>
import { chromium, webkit } from 'playwright-core'
const [, , U, S] = process.argv
let bad = 0; const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', t, x) }
const run = async (name) => {
  const b = name === 'wk' ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' })
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage(); const err = []; p.on('pageerror', (e) => err.push(String(e)))
  await p.addInitScript(() => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify({ met: true })) })
  for (const [k, path] of [['home', ''], ['sim', 'practice/simulators/aperture']]) {
    await p.goto(U + path); const r = p.locator('[role=slider]').first(); await r.waitFor(); await p.waitForTimeout(2500)
    await r.focus()
    const seen = [], picture = () => p.screenshot({ clip: { x: 0, y: 60, width: 390, height: 260 } })
    for (const [key, value] of [['Home', 'f/1.4'], ['End', 'f/16']]) { await p.keyboard.press(key); await p.waitForTimeout(700); ok(`${name} ${k} ${key} ${value}`, (await r.getAttribute('aria-valuetext')).includes(value), await r.getAttribute('aria-valuetext')); await p.evaluate(() => scrollTo(0, 0)); seen.push((await picture()).toString('base64')); await p.screenshot({ path: `${S}/ring-${name}-${k}-${key}.png` }) }
    ok(`${name} ${k} the picture changes`, seen[0] !== seen[1])
    await r.scrollIntoViewIfNeeded(); const a = await r.boundingBox(), v = await r.getAttribute('aria-valuenow'); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + a.width / 2 + 90, a.y + a.height / 2, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(500)
    const v1 = await r.getAttribute('aria-valuenow'); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + a.width / 2 - 90, a.y + a.height / 2, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(500)
    const v2 = await r.getAttribute('aria-valuenow'); ok(`${name} ${k} a drag turns it both ways`, v1 !== v2, `${v} ${v1} ${v2}`)
  }
  ok(name + ' no errors', !err.length, err.join()); await b.close()
}
await Promise.all([run('chrome'), run('wk')])
console.log('failures', bad)
