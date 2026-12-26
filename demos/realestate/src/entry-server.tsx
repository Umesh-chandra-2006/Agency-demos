import { renderToString } from 'react-dom/server'
import { App } from './App'
import { flats } from './data'
export { meta } from './meta'

export const routes = ['/', '/flats/', '/emi/', '/compare/', '/around/', '/visit/', ...flats.map((f) => `/flat/${f.id.toLowerCase()}/`)]
export const preloadFonts = [/jost-latin-wght-normal.*woff2$/]
export const render = (path: string) => renderToString(<App path={path} />)
