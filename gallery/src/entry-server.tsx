import { renderToString } from 'react-dom/server'
import { App } from './App'
import { agency } from '@shared/agency.config'

export const routes = ['/']
export const preloadFonts = [/epilogue-latin-wght-normal.*woff2$/]
export const meta = (path: string) =>
  path === '/'
    ? { title: `${agency.name}: working demos for Indian businesses`, description: 'Working demo websites for clinics, restaurants, shops, gyms, homes and hotels. Open one and try it on your phone.' }
    : { title: `Page not found | ${agency.name}`, description: 'This page does not exist.' }
export const render = (path: string) => renderToString(<App path={path} />)
