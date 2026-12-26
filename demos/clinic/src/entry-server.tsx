import { renderToString } from 'react-dom/server'
import { App } from './App'
import { doctors } from './data'
export { meta } from './meta'

export const routes = ['/', '/doctors/', ...doctors.map((d) => `/doctors/${d.id}/`), '/treatments/', '/book/', '/visit/']
export const preloadFonts = [/atkinson-hyperlegible-next-latin-wght-normal.*woff2$/]
export const render = (path: string) => renderToString(<App path={path} />)
