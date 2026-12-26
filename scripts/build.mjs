// Builds each site, then writes every route as real HTML so it works on GitHub Pages.
// Usage: npm run build            (all sites that exist)
//        npm run build -- clinic  (one site)
import { build } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { BASE, DEMOS, ROOT, baseOf, dirOf, outOf, viteConfig } from './config.mjs'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['gallery', ...DEMOS].filter((n) => fs.existsSync(path.join(dirOf(n), 'index.html')))

for (const name of names) {
  const t = Date.now()
  const cfg = viteConfig(name)
  const out = outOf(name)
  if (name === 'gallery') {
    for (const f of ['assets', 'index.html', '404.html']) fs.rmSync(path.join(out, f), { recursive: true, force: true })
  }
  await build({ ...cfg, build: { outDir: out, emptyOutDir: name !== 'gallery', target: 'es2022', assetsInlineLimit: 2048 } })
  const ssrOut = path.join(ROOT, '.ssr', name)
  await build({ ...cfg, build: { ssr: path.join(dirOf(name), 'src/entry-server.tsx'), outDir: ssrOut, emptyOutDir: true }, ssr: { noExternal: true } })

  const mod = await import(pathToFileURL(path.join(ssrOut, 'entry-server.js')).href + '?t=' + t)
  const template = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
  // Preload the main font file so headings do not shift.
  const files = fs.readdirSync(path.join(out, 'assets'))
  const preload = (mod.preloadFonts ?? [])
    .map((re) => files.find((f) => re.test(f)))
    .filter(Boolean)
    .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${baseOf(name)}assets/${f}">`)
    .join('')

  for (const route of [...mod.routes, '/404/']) {
    const { title, description } = mod.meta(route)
    const html = template
      .replace('<!--head-->', `<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">${preload}`)
      .replace('<!--app-->', () => mod.render(route))
    const file = route === '/404/' ? path.join(out, '404.html') : path.join(out, route, 'index.html')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, html)
  }
  console.log(`${name}: ${mod.routes.length} pages in ${((Date.now() - t) / 1000).toFixed(1)}s, base ${baseOf(name)}`)
}
fs.writeFileSync(path.join(ROOT, 'dist/.nojekyll'), '')
if (!BASE.startsWith('/') || !BASE.endsWith('/')) throw new Error('BASE_PATH must start and end with /')
