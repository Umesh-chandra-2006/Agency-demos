import { renderToString } from 'react-dom/server'
import { App } from './App'
export { meta } from './meta'

export const routes = ['/', '/menu/', '/tables/', '/order/', '/about/']
export const preloadFonts = [/rozha-one-latin-400-normal.*woff2$/, /mukta-latin-400-normal.*woff2$/]
export const render = (path: string) => renderToString(<App path={path} />)
