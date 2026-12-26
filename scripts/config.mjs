import { fileURLToPath } from 'node:url'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
/** The site root, as on Vercel. For GitHub Pages build with BASE_PATH=/repo-name/. Must start and end with a slash. */
export const BASE = process.env.BASE_PATH || '/'
export const DEMOS = ['clinic', 'restaurant', 'realestate', 'boutique', 'gym', 'hotel']

export const dirOf = (name) => path.join(ROOT, name === 'gallery' ? 'gallery' : `demos/${name}`)
export const outOf = (name) => path.join(ROOT, 'dist', name === 'gallery' ? '' : name)
export const baseOf = (name) => (name === 'gallery' ? BASE : `${BASE}${name}/`)

export const viteConfig = (name) => ({
  configFile: false,
  root: dirOf(name),
  base: baseOf(name),
  logLevel: 'warn',
  plugins: [react(), tailwind()],
  resolve: { alias: { '@shared': path.join(ROOT, 'shared') } },
  server: { port: 5173, strictPort: true, fs: { allow: [ROOT] } },
})
