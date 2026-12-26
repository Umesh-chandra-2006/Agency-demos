import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles.css'
import { App } from './App'

const root = document.getElementById('root')!
const path = '/' + decodeURI(location.pathname).slice(import.meta.env.BASE_URL.length)
// Prerendered pages are hydrated. The dev server starts from an empty shell.
if (root.firstElementChild) hydrateRoot(root, <App path={root.querySelector('[data-404]') ? '/404/' : path} />)
else createRoot(root).render(<App path={path} />)
