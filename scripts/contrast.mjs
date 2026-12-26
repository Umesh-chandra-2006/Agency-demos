// WCAG AA check. Each demo lists its real text and background pairs in palette.json.
// Usage: npm run contrast -- clinic
import fs from 'node:fs'
import path from 'node:path'
import { DEMOS, dirOf } from './config.mjs'
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
let bad = 0
for (const name of process.argv.slice(2).length ? process.argv.slice(2) : ['gallery', ...DEMOS]) {
  const file = path.join(dirOf(name), 'palette.json')
  if (!fs.existsSync(file)) continue
  const { colors, pairs } = JSON.parse(fs.readFileSync(file, 'utf8'))
  for (const [fg, bg, kind] of pairs) {
    const [a, b] = [lum(colors[fg]), lum(colors[bg])].sort((x, y) => y - x)
    const ratio = (a + 0.05) / (b + 0.05)
    const need = kind === 'text' ? 4.5 : 3 // "large" text and "ui" outlines need 3
    if (ratio < need) bad++
    console.log(`${ratio >= need ? 'pass' : 'FAIL'}  ${name}  ${fg} on ${bg}  ${ratio.toFixed(2)} (${kind}, needs ${need})`)
  }
}
process.exit(bad ? 1 : 0)
