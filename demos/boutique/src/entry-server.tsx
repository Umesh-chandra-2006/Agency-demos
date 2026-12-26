import { renderToString } from 'react-dom/server'
import { App } from './App'
import { pieces } from './data'
export { meta } from './meta'

export const routes = ['/', '/shop/', '/outfit/', '/size/', '/wishlist/', '/bag/', ...pieces.map((p) => `/piece/${p.id}/`)]
export const preloadFonts = [/kalnia-latin-wght-normal.*woff2$/, /figtree-latin-wght-normal.*woff2$/]
export const render = (path: string) => renderToString(<App path={path} />)
