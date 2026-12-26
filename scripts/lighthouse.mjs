// Real mobile Lighthouse scores for built pages, one at a time.
// Usage: node scripts/lighthouse.mjs clinic home book/ doctors/
import { spawn, execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { BASE, ROOT } from './config.mjs'
const [demo, ...pages] = process.argv.slice(2)
const out = path.join(ROOT, '.lighthouse')
fs.mkdirSync(out, { recursive: true })
const srv = spawn(process.execPath, [path.join(ROOT, 'scripts/serve.mjs')], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 700))
try {
  for (const p of pages.length ? pages : ['home']) {
    const url = `http://localhost:4173${BASE}${demo === 'gallery' ? '' : demo + '/'}${p === 'home' ? '' : p}`
    const file = path.join(out, `${demo}-${p.replace(/\W+/g, '_')}.json`)
    try {
      execFileSync(process.execPath, [path.join(ROOT, 'node_modules/lighthouse/cli/index.js'), url, '--quiet', '--output=json', `--output-path=${file}`, '--only-categories=performance,accessibility,best-practices,seo', '--chrome-flags=--headless=new'], { stdio: 'pipe', timeout: 110000 })
    } catch (e) {
      // On Windows Lighthouse can fail to delete its temp folder after a good run.
      if (!fs.existsSync(file) || Date.now() - fs.statSync(file).mtimeMs > 120000) { console.log(p, 'FAILED', String(e.stderr).slice(0, 400)); continue }
    }
    const r = JSON.parse(fs.readFileSync(file, 'utf8'))
    const c = Object.values(r.categories).map((x) => `${x.id} ${Math.round(x.score * 100)}`).join(', ')
    const m = ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift'].map((k) => r.audits[k].displayValue).join(' / ')
    console.log(`${p}: ${c}  (FCP/LCP/TBT/CLS ${m})`)
    const weak = Object.values(r.categories).filter((x) => x.id !== 'performance').flatMap((x) => x.auditRefs).map((a) => r.audits[a.id]).filter((a) => a.score !== null && a.score < 0.9)
    for (const a of weak) console.log('   -', a.id, a.title)
  }
} finally { srv.kill() }
