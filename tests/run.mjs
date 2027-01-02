// Builds the app into a temporary folder, serves it and runs the checks a few at a time.
// npm test                 the usual round
// npm test -- course fit   only these
// npm test -- --url=https://... [names]   an address that is already up. Read only: every check uses a browser profile of its own.
// Needs Chrome. The WebKit checks need Playwright's WebKit and are skipped, and said so, when it is missing.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve } from './serve.mjs'

const here = import.meta.dirname, root = join(here, '..'), args = process.argv.slice(2), names = args.filter((a) => !a.startsWith('--')), option = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3)
const browsers = process.env.PLAYWRIGHT_BROWSERS_PATH ?? (process.platform === 'win32' ? join(process.env.LOCALAPPDATA, 'ms-playwright') : process.platform === 'darwin' ? join(homedir(), 'Library/Caches/ms-playwright') : join(homedir(), '.cache/ms-playwright'))
const webkitFolder = existsSync(browsers) && readdirSync(browsers).filter((x) => x.startsWith('webkit-')).sort().at(-1)
const webkit = process.env.WEBKIT_PATH ?? (webkitFolder && join(browsers, webkitFolder, process.platform === 'win32' ? 'Playwright.exe' : 'pw_run.sh'))
const out = mkdtempSync(join(tmpdir(), 'focus-tests-')), shots = join(out, 'shots'); mkdirSync(shots)
let base = option('url'), server
if (!base) {
  const build = join(out, 'build'), code = await new Promise((done) => spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', build, '--logLevel', 'error'], { cwd: root, stdio: 'inherit' }).on('close', done)); if (code) process.exit(1)
  server = await serve(build, 4179); base = 'http://127.0.0.1:4179/FocusAcademy/'
}
const older = option('older') ?? '', WK = { WK: '1' }, focus = (tag, w, h, scale, env) => ['home,back,meet,opening,film,loadless', 'steps,rush,clocks', 'answers,streak,tip,quiz', 'end,exit,missions,less,calm,broken'].map((part, i) => [`focus-${tag}-${i + 1}`, 'guide', [join(shots, `${tag}-`), w, h, scale, part], env])
/** name, file, what comes after the address, environment */
const jobs = [
  ['storage', 'storage', [older]], ['copies', 'copies', []], ...[['course', []], ['course-320', [320, 640, 1.3]], ['course-820', [820, 1106]], ['course-1440', [1440, 900]], ['course-wk', [], WK]].flatMap(([n, size, env]) => [[n, 'course', size, { ...env, ONLY: 'structure' }], [n + '-more', 'course', size, { ...env, ONLY: 'structure', NOT: '1' }]]),
  ['hello', 'hello', []], ['micro', 'micro', []], ['micro-wk', 'micro', [], WK], ['fix', 'fix', []], ['feel', 'feel', ['-']], ['feel-wk', 'feel', ['-'], WK], ['net', 'net', [shots]],
  ['learn', 'learn', []], ['learn-320', 'learn', [320, 640, 1.3]], ['learn-820', 'learn', [820, 1106]], ['learn-1280', 'learn', [1280, 720]], ['learn-wk', 'learn', [], WK],
  ...[['', []], ['-320', [320, 640, 1.3]], ['-1280', [1280, 720]], ['-calm', [], { CALM: '1' }], ['-wk', [], WK]].flatMap(([n, size, env]) => ['entrance,home,quick,goals,reset,end', 'play,answers,pictures,quiz,weight'].map((ONLY, i) => [`again${n}-${i + 1}`, 'again', size, { ...env, ONLY }])),
  ['sway', 'sway', []], ['sway-320', 'sway', [320, 640, 1.3]], ['sway-1280', 'sway', [1280, 720]], ['sway-calm', 'sway', [], { CALM: '1' }], ['sway-wk', 'sway', [], WK],
  ['visual', 'visual', ['chrome']], ['visual-320', 'visual', ['chrome', 320, 640, 1.3]], ['visual-820', 'visual', ['chrome', 820, 1106]], ['visual-1440', 'visual', ['chrome', 1440, 900]], ['visual-wide', 'visual', ['chrome', 844, 390]], ['visual-wk', 'visual', ['webkit']],
  ...['1/4', '2/4', '3/4', '4/4'].flatMap((PART, i) => [[`fit-${i + 1}`, 'fit', ['chrome'], { PART }], [`fit-wk-${i + 1}`, 'fit', ['webkit'], { PART }]]), ['fit-insets-1', 'fit', ['chrome', 'insets'], { PART: '1/4' }], ['fit-insets-2', 'fit', ['chrome', 'insets'], { PART: '2/4' }],
  ['states', 'dyn', ['chrome', 390, 664]], ['states-wk', 'dyn', ['webkit', 375, 553]], ['strip', 'strip', [shots]], ['ring', 'ring', [shots]],
  ...focus('390', 390, 844, 1), ...focus('320', 320, 640, 1.3), ...focus('820', 820, 1106, 1), ...focus('1280', 1280, 800, 1), ...focus('wk', 390, 844, 1, WK),
]
const picked = names.length ? jobs.filter(([n]) => names.some((x) => n === x || n.startsWith(x + '-'))) : jobs
/** Seen before and understood. They are shown, and do not fail the round. */
const known = [
  /practice\/quizzes \| moves/, // 320x568: a sliver of content waits below
  /basics\/time\?step=4 press \d moves/, // the feedback adds a line, so there is a short scroll
  /home pictures cover-iso/, // WebKit asks for the last chapter card only when it is reached
]
const results = [], queue = picked.filter((j) => webkit || !(j[3]?.WK || j[2].includes('webkit')) || (results.push([j[0], 'SKIPPED, no WebKit']), false))
const run = ([name, file, rest, env]) => new Promise((done) => {
  let text = ''; const start = Date.now(), child = spawn(process.execPath, [join(here, file + '.mjs'), base, ...rest.map(String)], { env: { ...process.env, WEBKIT_PATH: webkit || '', ...env } }), stop = setTimeout(() => { text += '\nFAIL timeout'; child.kill() }, 280_000)
  child.stdout.on('data', (d) => (text += d)); child.stderr.on('data', (d) => (text += d))
  child.on('close', (code) => {
    clearTimeout(stop); writeFileSync(join(out, name + '.txt'), text)
    const lines = text.split('\n'), failed = lines.filter((l) => /^FAIL|timeout/.test(l) || (file === 'fit' && / \| /.test(l))), fresh = failed.filter((l) => !known.some((k) => k.test(l)))
    const state = code ? `BROKEN ${code}` : fresh.length ? `${fresh.length} FAILED` : failed.length ? `ok, ${failed.length} known` : 'ok'
    results.push([name, state]); console.log(`${state.padEnd(14)} ${name} (${Math.round((Date.now() - start) / 1000)}s)`); if (code) console.log(text.slice(-600)); fresh.slice(0, 8).forEach((l) => console.log('   ', l.slice(0, 220))); done()
  })
})
const lanes = +(option('lanes') ?? 3); await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) await run(queue.shift()) }))
server?.close(); const bad = results.filter(([, s]) => /FAILED|BROKEN/.test(s))
for (const [n, s] of results.filter(([, s]) => s.startsWith('SKIP'))) console.log(s, n)
console.log(`${results.length} checks, ${bad.length} with new failures. Output: ${out}`); if (!bad.length && !process.env.KEEP) rmSync(join(out, 'build'), { recursive: true, force: true })
process.exit(bad.length ? 1 : 0)
