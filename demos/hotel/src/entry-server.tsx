import { renderToString } from 'react-dom/server'
import { App } from './App'
export { meta } from './meta'

export const routes = ['/', '/rooms/', '/room/', '/dates/', '/days/', '/stay/', '/here/']
export const preloadFonts = [/alegreya-latin-wght-normal.*woff2$/, /alegreya-sans-latin-400-normal.*woff2$/]
export const render = (path: string) => renderToString(<App path={path} />)
