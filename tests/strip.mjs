// node strip.mjs <url> <shots dir> : the arrow strip against the tab bar, with and without a safe area
import { chromium, webkit } from 'playwright-core'
const [, , U, S] = process.argv; let bad = 0
const run = async (k, safe) => {
  const b = k === 'webkit' ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' })
  for (const [W, H, t] of [[320, 568, 1], [320, 568, 1.3], [360, 640, 1.15], [390, 664, 1], [430, 740, 1], [844, 390, 1], [820, 1106, 1], [1280, 620, 1]]) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, deviceScaleFactor: 2, ...(k === 'webkit' ? {} : { isMobile: W < 900 }) }), p = await c.newPage()
    if (safe) await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: safe, bottomMax: safe } })
    await p.addInitScript((t) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify({ met: true, settings: { textScale: t, mascot: 'off' } })) }, t)
    for (const at of ['practice', 'course/basics', 'course/basics/time?step=2', 'course']) {
      await p.goto(U + at); await p.waitForTimeout(at === 'practice' ? 700 : 450)
      const read = () => p.evaluate(() => { const q = document.querySelector('[data-more]'), a = q.getBoundingClientRect(), n = document.querySelector('header nav'), r = n.getBoundingClientRect(), tab = getComputedStyle(n).position === 'fixed', tail = document.querySelector('[class*=_tail_]').getBoundingClientRect(), up = q.querySelector('button').getBoundingClientRect(), more = q.querySelector('span').getBoundingClientRect(), row = [...n.querySelectorAll('a')].map((x) => x.getBoundingClientRect())
        return { gap: (tab ? r.top : innerHeight) - a.bottom, nav: r.height, tab, more: q.dataset.more, far: q.dataset.far, strip: +getComputedStyle(q, '::before').opacity + +getComputedStyle(q, '::after').opacity, end: tail.top - a.top, arrow: (tab ? r.top : innerHeight) - more.bottom, upHid: tab ? up.bottom - r.top : 0, cut: Math.max(...row.map((x) => x.bottom)) - innerHeight, main: parseFloat(getComputedStyle(document.querySelector('main')).paddingBottom) } })
      const name = `${k} safe ${safe} ${W}x${H}@${t} ${at}`, f = (w) => { bad++; console.log('FAIL', name, w) }
      let r = await read()
      if (r.gap > 0.01) f(`gap ${r.gap.toFixed(1)}`); if (r.gap < -1.6) f(`strip ${(-r.gap).toFixed(1)} under the bar`)
      if (r.tab && Math.abs(r.nav - r.main) > 0.6) f(`bar ${r.nav} but room for ${r.main}`)
      if (r.tab && r.cut > -safe) f(`labels in the safe area ${r.cut}`)
      if (r.more === 'false' && r.far === 'false' && r.strip) f('strip stays without need')
      if (S && at === 'practice' && W === 390) await p.screenshot({ path: `${S}/strip-${k}-${safe}.png`, clip: { x: 0, y: H - 190, width: W, height: 190 } })
      if (r.more === 'true') { await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(500); r = await read(); if (r.end > 0.5) f(`last content ${r.end.toFixed(1)} behind the strip`); if (r.more === 'true') f('arrow at the end') }
    }
    await c.close()
  }
  await b.close()
}
await Promise.all([run('chrome', 0), run('chrome', 21), run('chrome', 34), run('webkit', 0)]); console.log('failures', bad)
