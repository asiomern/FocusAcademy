// The saving itself, without a browser: tabs of this version and of scroll-2 (store-of-scroll-2.ts, as it was published) press at random on one shared storage.
// Nothing that was done may be lost without being offered back, and nothing that was removed on purpose may come back alone.
// node tests/copies.mjs - [rounds] [first seed]
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
process.removeAllListeners('warning')
const js = (f) => stripTypeScriptTypes(readFileSync(new URL(f, import.meta.url), 'utf8')).replace(/^import .*$/gm, '').replace(/^export /gm, '')
const room = 'const useSyncExternalStore = () => {};\n'
const NEW = `${room}const { nextCopy, reconcile, sumOf, together } = (() => {${js('../src/lib/safety.ts')}; return { nextCopy, reconcile, sumOf, together }})();\n${js('../src/lib/store.ts')}; return { actions, getState, getKept: () => kept }`
const OLD = `${room}${js('store-of-scroll-2.ts')}; return { actions, getState }`
const KEY = 'focus-academy:v1', COPY = 'focus-academy:copy', DAMAGED = 'focus-academy:damaged'

export function world() {
  const data = new Map(), tabs = new Set(); let now = 1.8e12
  const open = (code) => {
    const on = [], tab = {}
    const send = (key, newValue) => { for (const t of tabs) if (t !== tab) t.hear({ key, newValue }) }
    const localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { if (data.get(k) === v) return; data.set(k, v); send(k, v) }, removeItem: (k) => { if (data.delete(k)) send(k, null) } }
    const window = { addEventListener: (n, f) => n === 'storage' && on.push(f), matchMedia: () => ({ matches: false }) }, document = { documentElement: { style: { setProperty() {} }, dataset: {} }, addEventListener() {} }
    tab.hear = (e) => on.forEach((f) => f(e))
    Object.assign(tab, new Function('window', 'document', 'localStorage', 'performance', 'Date', code)(window, document, localStorage, { now: () => now }, { now: () => now }))
    tabs.add(tab); tab.close = () => tabs.delete(tab); return tab
  }
  return { data, wait: (ms) => { now += ms }, clear: (k) => { data.delete(k); for (const t of tabs) t.hear({ key: k, newValue: null }) }, clock: () => now, newTab: () => open(NEW), oldTab: () => open(OLD) }
}
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v ? '' : x) }
const lessons = (t) => [...t.getState().completedLessons].sort().join(), quiz = (at) => ({ quizId: 'basics-quiz', correct: 5, total: 6, at })
/** An old tab is open on `start`, then this version opens beside it. */
const pair = (start = ['a']) => { const w = world(), o = w.oldTab(); o.actions.setMet(true); for (const l of start) { o.actions.reachStep(l, 2); o.actions.completeLesson(l) } w.wait(5000); const n = w.newTab(); return { w, o, n } }

{ const { w, o, n } = pair(); n.actions.completeLesson('b'); n.actions.setName('דנה'); n.actions.addQuizResult(quiz(7)); w.wait(9000); o.actions.visitLesson('x', 'y')
  ok('an old tab writes over two newer things: both are back alone', lessons(n) === 'a,b' && n.getState().quizResults.length === 1 && n.getState().name === 'דנה' && !n.getKept()); ok('and what it did is kept too', n.getState().lastLesson.lessonId === 'y')
  n.close(); const again = w.newTab(); ok('also when this version is only opened later', lessons(again) === 'a,b'); again.actions.completeLesson('c'); w.wait(9000); o.actions.completeLesson('d'); ok('and again, as often as it happens', lessons(again) === 'a,b,c,d', lessons(again)); ok('a new tab reads the same', lessons(w.newTab()) === 'a,b,c,d') }
{ const { w, o, n } = pair(); n.actions.completeLesson('b'); w.wait(9000); o.actions.resetProgress(); ok('a reset in the old tab stands', lessons(n) === ''); ok('what it did not know about is offered', n.getKept()?.completedLessons.includes('b')); n.actions.completeLesson('c'); ok('the offer waits while learning goes on', lessons(n) === 'c' && n.getKept()?.completedLessons.includes('b')); n.actions.takeBack(); ok('taken back when asked, with nothing lost', lessons(n) === 'a,b,c' && !n.getKept(), lessons(n)) }
{ const { w, o, n } = pair(); n.actions.completeLesson('b'); w.wait(9000); o.actions.resetProgress(); n.actions.leaveOut(); ok('left out: gone for good', lessons(n) === '' && !n.getKept() && !w.newTab().getKept()); w.wait(9000); o.actions.completeLesson('d'); ok('and stays so after the old tab writes again', lessons(n) === 'd' && !n.getKept(), lessons(n) + JSON.stringify(n.getKept())) }
{ const { w, o, n } = pair(['a', 'b']); n.actions.completeLesson('c'); w.wait(9000); o.actions.toggleLesson('a'); ok('a mark taken off in the old tab does not come back alone', !lessons(n).includes('a') && n.getKept()?.completedLessons.includes('a')) }
{ const { w, o, n } = pair(['a', 'b']); n.actions.resetProgress(); w.wait(9000); o.actions.visitLesson('x', 'y'); ok('a reset here is not undone by an old tab', lessons(n) === '' && !n.getState().quizResults.length && !n.getKept(), lessons(n)); o.actions.completeLesson('d'); ok('only what was done after it counts', lessons(n) === 'd', lessons(n)) }
{ const { w, o, n } = pair(['a', 'b']); n.actions.markLesson('a', false); w.wait(9000); o.actions.visitLesson('x', 'y'); ok('a mark taken off here is not undone by an old tab', lessons(n) === 'b', lessons(n)) }
{ const { w, o, n } = pair([]); n.actions.completeLesson('b'); w.wait(9000); o.actions.visitLesson('x', 'y'); ok('the old tab had nothing, so a reset cannot be ruled out: offered', lessons(n) === '' && n.getKept()?.completedLessons.includes('b')); n.actions.takeBack(); ok('and taken back', lessons(n) === 'b') }
{ const { w, n } = pair(); n.actions.completeLesson('b'); w.wait(9000); const o = w.oldTab(); n.close(); o.actions.completeLesson('c'); o.actions.toggleLesson('a'); ok('going back to the old version and forward again: its choices stand, nothing is asked', lessons(w.newTab()) === 'b,c' && !w.newTab().getKept()) }
{ // Damage, in every combination
  const fresh = () => { const { w, n } = pair(); n.actions.completeLesson('b'); n.actions.setName('דנה'); n.actions.addQuizResult(quiz(7)); w.wait(5000); return w }
  const whole = (t) => lessons(t) === 'a,b' && t.getState().name === 'דנה' && t.getState().quizResults.length === 1 && t.getState().lessonSteps.a === 0
  for (const junk of ['', '{"met":tr', '[]', 'null', '7', '"x"']) { const w = fresh(); w.data.set(KEY, junk); const t = w.newTab(); ok(`saved data is ${junk || 'empty'}: all of it comes from the copy`, whole(t) && w.data.get(DAMAGED) === junk); t.actions.completeLesson('c'); ok('   and is saved again', lessons(w.newTab()) === 'a,b,c') }
  for (const [f, v] of Object.entries({ completedLessons: [null, 5], quizResults: {}, lessonSteps: 'x', name: 4, settings: [], completedMissions: 0 })) { const w = fresh(); w.data.set(KEY, JSON.stringify({ ...JSON.parse(w.data.get(KEY)), [f]: v })); ok(`damaged ${f}: taken from the copy`, whole(w.newTab()) && !w.newTab().getKept()) }
  const wrong = []; const good = JSON.parse(fresh().data.get(COPY)), cases = ['', '{"n":', 'null', '[]', '5', {}, { ...good, n: 'x' }, { ...good, state: null }, { ...good, state: { ...good.state, completedLessons: [null] } }, { ...good, bases: [] }, { ...good, bases: { '': {} } }, { ...good, gone: [1] }, { ...good, gone: null }, { ...good, past: 4 }, { ...good, kept: 3 }, { ...good, kept: { completedLessons: 'x' } }]
  for (const c of cases) { const w = fresh(); w.data.set(COPY, typeof c === 'string' ? c : JSON.stringify(c)); try { const t = w.newTab(); if (!whole(t) || t.getKept()) wrong.push(c); t.actions.completeLesson('c'); if (lessons(w.newTab()) !== 'a,b,c' || JSON.parse(w.data.get(COPY)).state.completedLessons.length !== 3) wrong.push(c) } catch (e) { wrong.push([c, String(e)]) } }
  ok(`${cases.length} kinds of damaged copy: ignored, and made anew`, !wrong.length, JSON.stringify(wrong))
  const w = fresh(); w.data.set(KEY, '{'); w.data.set(COPY, '{'); ok('both damaged: opens as new', lessons(w.newTab()) === '')
  const c = fresh(); c.clear(KEY); ok('saved data was deleted: the copy does not bring it back', lessons(c.newTab()) === '') ; c.newTab().actions.completeLesson('z'); ok('   nor later', lessons(c.newTab()) === 'z' && !c.newTab().getKept())
  const r = fresh(); r.newTab().actions.resetProgress(); r.data.set(KEY, '{'); ok('reset, and then damage: what was deleted stays deleted', lessons(r.newTab()) === '' && !r.newTab().getKept())
}
{ // At random
  const rounds = +(process.argv[3] ?? 4000), first = +(process.argv[4] ?? 1); let lost = [], back = [], offered = 0, alone = 0
  for (let seed = first; seed < first + rounds; seed++) {
    let h = seed * 2654435761 % 2 ** 32; const rnd = (n) => { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return ((h ^ (h >>> 13)) >>> 0) % n }
    const w = world(), want = new Map(), log = [], ids = ['a', 'b', 'c', 'd', 'e']; let o = w.oldTab(), n = [], started = false
    const put = (id, on) => want.set(id, on), everything = () => [...want.keys()].forEach((k) => put(k, false))
    for (let i = 0; i < 16; i++) {
      w.wait(rnd(6) ? 3000 + rnd(1e6) : 400); if (i === 4) started = true
      if (started && (!n.length || !rnd(5))) { if (n.length > 1) n.shift().close(); n.push(w.newTab()); log.push('open') }
      if (started && !rnd(25)) { o.close(); o = w.oldTab(); log.push('old reloads') }
      const old = !started || !rnd(3), t = old ? o : n[rnd(n.length)], x = ids[rnd(5)], kind = rnd(12), has = (k) => t.getState()[k].includes(x), name = old ? 'old' : 'new'
      if (kind < 5) { const again = has('completedLessons'); t.actions.completeLesson(x); if (!again) put('l:' + x, true); log.push(`${name} ${again ? '=' : '+'}${x}`) } // marking again what is marked there changes nothing
      else if (kind < 7) { const on = !has('completedMissions'); old ? t.actions.toggleMission(x) : t.actions.markMission(x, on); put('m:' + x, on); log.push(`${name} ${on ? '+' : '-'}m${x}`) }
      else if (kind === 7) { const on = !has('completedLessons'); old ? t.actions.toggleLesson(x) : t.actions.markLesson(x, on); put('l:' + x, on); log.push(`${name} ${on ? '+' : '-'}${x}`) }
      else if (kind === 8) { t.actions.addQuizResult(quiz(w.clock())); put(`q:${w.clock()}`, true); log.push(name + ' quiz') }
      else if (kind === 9 && !rnd(3)) { t.actions.resetProgress(); everything(); log.push(name + ' RESET') }
      else { t.actions.visitLesson(x, x); log.push(name + ' visit') }
    }
    const end = w.newTab(), all = (s) => new Set(s ? [...s.completedLessons.map((v) => 'l:' + v), ...s.completedMissions.map((v) => 'm:' + v), ...s.quizResults.map((r) => 'q:' + r.at)] : []), here = all(end.getState()), kept = all(end.getKept()); if (kept.size) offered++; else alone++
    for (const [id, on] of want) { if (on && !here.has(id) && !kept.has(id)) lost.push(`${seed} ${id}: ${log.join(', ')}`); if (!on && here.has(id)) back.push(`${seed} ${id}: ${log.join(', ')}`) }
  }
  ok(`${rounds} random rounds: nothing is lost without an offer`, !lost.length, `${lost.length}\n${lost.slice(0, 6).join('\n')}`); ok('nothing removed on purpose came back alone', !back.length, `${back.length}\n${back.slice(0, 6).join('\n')}`); console.log(`     ended with an offer: ${offered}, without: ${alone}`)
}
/** Several tabs as a browser really runs them: each has its own view of the storage, and hears of the others late, here up to `slow` ms. */
function late(rnd, slow) {
  const truth = new Map(), jobs = [], tabs = []; let now = 1.8e12, order = 0
  const at = (who, lane, f) => { const t = Math.max(now + 1 + rnd(slow), (who[lane] ?? 0)); who[lane] = t; jobs.push({ t, o: order++, f }) }
  const newTab = () => {
    const view = new Map(truth), mine = new Map(), on = [], tab = {}
    const write = (k, v) => { const old = view.get(k) ?? null; if (old === v) return; v === null ? view.delete(k) : view.set(k, v); mine.set(k, (mine.get(k) ?? 0) + 1); at(tab, 'out', () => { v === null ? truth.delete(k) : truth.set(k, v); for (const t of tabs) at(t, 'in', () => t.hear(tab, k, v)) }) }
    tab.hear = (from, k, v) => { if (from === tab) return mine.set(k, mine.get(k) - 1); if (!mine.get(k)) v === null ? view.delete(k) : view.set(k, v); on.forEach((f) => f({ key: k, newValue: v })) }
    const window = { addEventListener: (n, f) => n === 'storage' && on.push(f), matchMedia: () => ({ matches: false }) }, document = { documentElement: { style: { setProperty() {} }, dataset: {} }, addEventListener() {} }
    Object.assign(tab, new Function('window', 'document', 'localStorage', 'performance', 'Date', NEW)(window, document, { getItem: (k) => view.get(k) ?? null, setItem: write, removeItem: (k) => write(k, null) }, { now: () => now }, { now: () => now }))
    tabs.push(tab); return tab
  }
  const run = (until = Infinity) => { for (let i = 0; i < 20000 && jobs.length; i++) { jobs.sort((a, b) => a.t - b.t || a.o - b.o); if (jobs[0].t > until) break; const j = jobs.shift(); now = Math.max(now, j.t); j.f() } if (until < Infinity) now = until; return !jobs.length }
  return { newTab, run, wait: (ms) => run(now + ms), truth }
}
{ const rounds = 1500, wrong = [], undone = []; let endless = 0
  for (let seed = 1; seed <= rounds; seed++) {
    let h = seed * 2654435761 % 2 ** 32; const rnd = (n) => { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return ((h ^ (h >>> 13)) >>> 0) % n }
    const w = late(rnd, [5, 400, 3000][seed % 3]), tabs = Array.from({ length: 2 + seed % 2 }, () => w.newTab()), want = {}, log = []
    // Every tab has things of its own to press, so there is one right answer however the presses cross.
    for (let i = 0; i < 12; i++) { const n = rnd(tabs.length), x = `${'abc'[n]}${rnd(3)}`, on = !tabs[n].getState().completedMissions.includes(x); tabs[n].actions.markMission(x, on); want[x] = on; log.push(`${n}${on ? '+' : '-'}${x}`); if (rnd(3)) { const ms = rnd(900); w.wait(ms); log.push(ms) } }
    if (!w.run()) endless++
    w.wait(60_000)
    const right = Object.keys(want).filter((x) => want[x]).sort().join(), got = [...tabs, w.newTab()].map((t) => [...t.getState().completedMissions].sort().join()); if (got.some((g) => g !== right)) wrong.push(`${seed} want ${right} got ${got.join(' | ')}: ${log.join(' ')}`)
    // Everyone has heard everything. What one tab takes off or moves now stays so in all of them.
    const [a, d] = tabs; a.actions.markMission('z', true); a.actions.reachStep('l', 3); w.run(); a.actions.markMission('z', true); a.actions.reachStep('l', 3); d.actions.markMission('z', false); d.actions.reachStep('l', 4); w.run()
    if (tabs.some((t) => t.getState().completedMissions.includes('z') || t.getState().lessonSteps.l !== 4)) undone.push(seed)
    d.actions.resetProgress(); w.run(); if (tabs.some((t) => t.getState().completedMissions.length || Object.keys(t.getState().lessonSteps).length)) undone.push(`${seed} reset`)
  }
  ok(`${rounds} rounds of tabs that hear late: nothing is lost, and all of them agree`, !wrong.length, `${wrong.length}\n${wrong.slice(0, 4).join('\n')}`); ok('what was undone in another tab stays undone', !undone.length, `${undone.length}: ${undone.slice(0, 8).join(', ')}`); ok('and they come to rest', !endless, endless)
}
console.log('failures', bad); process.exitCode = bad ? 1 : 0
