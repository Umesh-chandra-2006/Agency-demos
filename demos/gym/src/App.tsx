import { useEffect, useState } from 'react'
import { DemoBar } from '@shared/DemoBar'
import { Link, Router, useRoute } from '@shared/router'
import { hours } from './data'
import { meta } from './meta'
import { StoreProvider, useStore } from './store'
import { Head } from './ui'
import { Home } from './pages/Home'
import { Timetable } from './pages/Timetable'
import { Plans } from './pages/Plans'
import { TrialPage } from './pages/Trial'
import { Floor } from './pages/Floor'

const nav = [['/timetable/', 'Timetable'], ['/plans/', 'Plans'], ['/floor/', 'The floor']] as const
const pages: Record<string, () => React.ReactNode> = { '/': Home, '/timetable/': Timetable, '/plans/': Plans, '/trial/': TrialPage, '/floor/': Floor }

function Header() {
  const { trial, said } = useStore()
  const { path } = useRoute()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return (
    <header className="head" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap head-in">
        <Link to="/" exact className="logo">Dhakka</Link>
        <nav id="nav" aria-label="Main" data-open={open || undefined}>{nav.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
        <Link to="/trial/" className="btn btn-red btn-small">{trial ? 'Your trial' : 'Free trial'}</Link>
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      </div>
      <p className="sr-only" role="status">{said}</p>
    </header>
  )
}
function Page() {
  const { path } = useRoute(), P = pages[path]
  if (P) return <P />
  return <main id="main" data-404><Head title="No rep"><p className="mt-3 text-xl">This page does not exist. The link may be old or mistyped.</p><Link to="/" className="btn btn-red mt-6">Back to the bar</Link></Head></main>
}
export function App({ path }: { path: string }) {
  return (
    <Router initial={path} meta={meta}>
      <StoreProvider>
        <a href="#main" className="skip">Skip to content</a>
        <DemoBar demo="gym" about="Dhakka" states={[
          { id: 'slow3d', label: '3D loads slowly' },
          { id: 'no3d', label: '3D not available' },
          { id: 'full', label: 'Every class full' },
          { id: 'trialfail', label: 'Trial booking fails once' },
        ]} />
        <Header />
        <Page />
        <footer className="foot">
          <div className="wrap foot-in">
            <div><p className="logo">Dhakka</p><p className="mt-2 max-w-[44ch]">An invented gym in an old printing shed in Kothrud, Pune. Prices, classes and coaches are samples.</p></div>
            <dl>{hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
            <ul>{[...nav, ['/trial/', 'Free trial'] as const].map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul>
          </div>
        </footer>
      </StoreProvider>
    </Router>
  )
}
