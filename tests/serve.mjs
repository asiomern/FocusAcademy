// Serves a built folder the way GitHub Pages does: under /FocusAcademy/, and 404.html for inner addresses.
// node tests/serve.mjs <folder> <port>
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json' }
export function serve(folder, port) {
  const root = resolve(folder), base = '/FocusAcademy/'
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (!path.startsWith(base)) return res.writeHead(404).end()
    const file = resolve(root, path.slice(base.length) || 'index.html')
    try { if (!file.startsWith(root + sep)) throw 0; const body = await readFile(file); res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }).end(body) } catch { res.writeHead(404, { 'content-type': types['.html'] }).end(await readFile(resolve(root, '404.html'))) }
  })
  return new Promise((done, fail) => server.once('error', fail).listen(port, '127.0.0.1', () => done(server)))
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { await serve(process.argv[2], +process.argv[3]); console.log('ready') }
