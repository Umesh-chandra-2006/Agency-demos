import { renderToString } from 'react-dom/server'
import { App } from './App'
export { meta } from './meta'

export const routes = ['/', '/timetable/', '/plans/', '/trial/', '/floor/']
export const preloadFonts = [/saira-latin-standard-normal.*woff2$/]
export const render = (path: string) => renderToString(<App path={path} />)
