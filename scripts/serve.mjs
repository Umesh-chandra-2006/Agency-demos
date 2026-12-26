// Serves dist/ the way GitHub Pages does: gzip, folder index files, 404.html.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { BASE, ROOT } from './config.mjs'
const dist = path.join(ROOT, 'dist')
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp', avif: 'image/avif', jpg: 'image/jpeg', png: 'image/png', json: 'application/json', txt: 'text/plain; charset=utf-8', xml: 'application/xml' }
const port = Number(process.env.PORT || 4173)
const cache = new Map()
http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0])
    if (url === '/robots.txt') return res.writeHead(404).end()
    if (!url.startsWith(BASE)) return res.writeHead(302, { location: BASE }).end()
    let file = path.join(dist, url.slice(BASE.length))
    let code = 200
    if (!file.startsWith(dist)) return res.writeHead(400).end()
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!url.endsWith('/')) return res.writeHead(301, { location: url + '/' }).end()
      file = path.join(file, 'index.html')
    }
    if (!fs.existsSync(file)) {
      code = 404
      file = path.join(dist, '404.html')
      if (!fs.existsSync(file)) return res.writeHead(404).end('Not found')
    }
    const ext = path.extname(file).slice(1)
    const stamp = file + fs.statSync(file).mtimeMs
    const text = /html|js|css|svg|json|txt|xml/.test(ext)
    if (!cache.has(stamp)) cache.set(stamp, text ? zlib.gzipSync(fs.readFileSync(file)) : fs.readFileSync(file))
    res.writeHead(code, { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'max-age=600', ...(text ? { 'content-encoding': 'gzip' } : {}) })
    res.end(cache.get(stamp))
  })
  .listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${BASE}`))
