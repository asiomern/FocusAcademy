// node visual.mjs <url> <chrome|webkit> <w> <h> <scale> : every screen and step. Pictures, sideways overflow, needless scrolling, the arrow, the way up.
import { chromium, webkit } from 'playwright-core'
import { screens } from './screens.mjs'
const [, , U, which = 'chrome', W = 390, H = 844, scale = 1] = process.argv
const b = which === 'webkit' ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH }) : await chromium.launch({ channel: 'chrome' })
const phone = +W < 800
let bad = 0, still = 0, long = 0
const fail = (at, what) => { bad++; console.log('FAIL', at || 'home', what) }
const work = async (list) => {
  const c = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, ...(phone ? { isMobile: which !== 'webkit' || undefined, hasTouch: true } : {}) })
  await c.addInitScript((s) => { if (!localStorage.length) localStorage.setItem('focus-academy:v1', JSON.stringify({ met: true, seenFilms: ['basics/how-a-photo-forms'], settings: { textScale: +s } })) }, scale)
  const p = await c.newPage(); let at = ''
  p.on('pageerror', (e) => /access control checks|Cannot load blob/.test(e) || fail(at, String(e))) // WebKit reports files of a page that was left while they were still on their way; p.on('response', (r) => { if (r.status() >= 400 && r.url().includes('/images/')) fail(at, r.status() + r.url()) })
  for (at of list) {
    await p.goto(U + at); await p.waitForTimeout(450)
    await p.evaluate(() => Promise.race([Promise.allSettled(document.getAnimations().filter((a) => a.effect.getComputedTiming().endTime < 2000).map((a) => a.finished)), new Promise((r) => setTimeout(r, 2000))])) // a question that is still sliding in is wider than the window for a moment
    const r = await p.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)), root = document.documentElement, q = document.querySelector('[data-more]'), out = []
      const main = document.querySelector('main'), bar = parseFloat(getComputedStyle(main).paddingBottom)
      const can = root.scrollHeight - root.clientHeight
      const tail = document.querySelector('[class*=_tail_]')
      const end = tail ? tail.getBoundingClientRect().top + scrollY : main.getBoundingClientRect().bottom + scrollY - bar
      const need = end - (root.clientHeight - bar)
      if (root.scrollWidth > root.clientWidth) out.push('sideways ' + (root.scrollWidth - root.clientWidth))
      if (can > 0 && need <= 0) out.push(`scrolls ${can}px with nothing below`)
      if (can <= 0 && need > 1) out.push(`cannot reach ${need}px`)
      const cut = [...document.querySelectorAll('main li a')].filter((a) => a.checkVisibility({ visibilityProperty: true }) && getComputedStyle(a).overflow === 'hidden').filter((a) => { const r = a.getBoundingClientRect(); return [...a.querySelectorAll('h3, p')].some((e) => { const x = e.getBoundingClientRect(); return x.top < r.top - 1 || x.bottom > r.bottom + 1 || x.left < r.left - 1 || x.right > r.right + 1 }) })
      if (cut.length) out.push('text cut in ' + cut.map((a) => a.querySelector('h3').textContent))
      for (let i = 0; i < 20 && (need > 12) !== (q.dataset.more === 'true'); i++) await wait(100)
      if ((need > 12) !== (q.dataset.more === 'true')) out.push(`arrow ${q.dataset.more} need ${Math.round(need)}`)
      for (let y = 0; y < root.scrollHeight; y += innerHeight * 0.7) { scrollTo(0, y); await wait(40) }
      scrollTo(0, root.scrollHeight); await wait(250)
      const up = () => can > 1 && (scrollY > root.clientHeight * 0.25 || scrollY >= 64)
      for (let i = 0; i < 20 && (q.dataset.more === 'true' || up() !== (q.dataset.far === 'true')); i++) await wait(100) // a busy computer
      if (q.dataset.more === 'true') out.push('arrow stays at the bottom')
      const far = can > 1 && (scrollY > root.clientHeight * 0.25 || scrollY >= 64)
      if (far !== (q.dataset.far === 'true')) out.push('way up ' + q.dataset.far)
      const end2 = Date.now() + 4000; let broken
      do { broken = [...document.images].filter((i) => i.getClientRects().length && (!i.complete || !i.naturalWidth)); if (broken.length) await wait(100) } while (broken.length && Date.now() < end2)
      if (broken.length) out.push('pictures ' + broken.map((i) => i.currentSrc.split('/').pop()))
      return { out, need }
    })
    r.need > 0 ? long++ : still++
    r.out.forEach((x) => fail(at, x))
  }
  await c.close()
}
const n = 5; await Promise.all(Array.from({ length: n }, (_, k) => work(screens.filter((_, i) => i % n === k))))
console.log(`${which} ${W}x${H} x${scale}: ${screens.length} screens, ${still} still, ${long} long, ${bad} failures`); await b.close()
