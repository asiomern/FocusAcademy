/** Runs in the page: what can be seen against what can be scrolled, both arrows and the elastic lock. */
export const probe = async (canLock) => {
  const calm = async (ok) => { for (let i = 0; i < 20 && !ok(); i++) await wait(50) }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), root = document.documentElement, out = []
  const main = document.querySelector('main'), cue = document.querySelector('[data-more]')
  scrollTo(0, 0); await wait(120)
  const bar = parseFloat(getComputedStyle(main).paddingBottom), room = root.clientHeight - bar
  let ink = 0, who = ''
  const see = (q, n, e) => { let r = { width: q.width, height: q.height, bottom: q.bottom }; for (let a = e?.parentElement; a && a !== main; a = a.parentElement) if (getComputedStyle(a).overflowY !== 'visible') r.bottom = Math.min(r.bottom, a.getBoundingClientRect().bottom); if (r.width > 1 && r.height > 1 && r.bottom + scrollY > ink) { ink = r.bottom + scrollY; who = n } }
  const w = document.createTreeWalker(main, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  while (w.nextNode()) {
    const n = w.currentNode, e = n.nodeType === 3 ? n.parentElement : n
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.sr-only,[inert]')) continue
    if (n.nodeType === 3) { if (n.data.trim()) { const g = document.createRange(); g.selectNodeContents(n); see(g.getBoundingClientRect(), n.data.slice(0, 20), e) } continue }
    const c = getComputedStyle(e)
    if (/^(IMG|svg|CANVAS|INPUT|BUTTON|VIDEO)$/.test(e.tagName) || c.borderBottomWidth !== '0px' || (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && e.getBoundingClientRect().height < root.clientHeight * 0.95)) see(e.getBoundingClientRect(), e.tagName + '.' + String(e.className?.baseVal ?? e.className).slice(0, 20), e)
  }
  await wait(140)
  const can = root.scrollHeight - root.clientHeight, over = Math.round(ink - room)
  if (can > 0 && over <= 0) out.push(`moves ${can} but all is visible, spare ${-over}`)
  else if (can > 0 && over < 28) out.push(`moves ${can} for ${over} of content [${who}]`)
  if (can <= 0 && over > 2) out.push(`hidden ${over} [${who}]`)
  const more = () => cue.dataset.more === 'true', far = () => cue.dataset.far === 'true'
  if (can <= 0 && (more() || far())) out.push('arrow on a still screen')
  if (can > 28 && !more() && over > 28) out.push(`no down arrow, more below ${over}`)
  if (far()) out.push('way up at the top')
  if (canLock) { const locked = CSS.supports('overscroll-behavior', 'none') && CSS.supports('touch-action', 'pan-x pinch-zoom') ? getComputedStyle(root).overscrollBehaviorY === 'none' && getComputedStyle(root).touchAction !== 'auto' : root.dataset.still === 'true'; if (locked !== can <= 0) out.push(`elastic lock ${locked}`) }
  if (can > 0) {
    scrollTo(0, root.scrollHeight); await calm(() => !more() && (can < 100 || far()))
    if (more()) out.push('down arrow at the bottom')
    if (can >= 100 && !far()) out.push(`no way up at the bottom of ${can}`)
    if (can > root.clientHeight * 0.6) { scrollTo(0, can / 2); await calm(() => far() && more()); if (!far()) out.push(`no way up after ${Math.round(can / 2)}`); if (!more()) out.push('no down arrow midway') }
    scrollTo(0, 0); await calm(() => !far()); if (far()) out.push('way up stays at the top')
  }
  return { out, can }
}
