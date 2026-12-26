import { createServer } from 'vite'
import { viteConfig } from './config.mjs'
const name = process.argv[2]
if (!name) {
  console.error('Usage: npm run dev -- clinic')
  process.exit(1)
}
const server = await createServer({ ...viteConfig(name), logLevel: 'info' })
await server.listen()
server.printUrls()
