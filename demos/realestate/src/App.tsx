import { useEffect, useState } from 'react'
import { DemoBar } from '@shared/DemoBar'
import { Link, Router, useRoute } from '@shared/router'
import { flatById } from './data'
import { meta } from './meta'
import { StoreProvider, useStore } from './store'
import { Head, Mark } from './ui'
import { Home } from './pages/Home'
import { Flats } from './pages/Flats'
import { FlatPage } from './pages/Flat'
import { Emi } from './pages/Emi'
import { Compare } from './pages/Compare'
import { Around } from './pages/Around'
import { Visit } from './pages/Visit'

const nav = [['/flats/', 'All flats'], ['/emi/', 'Monthly payment'], ['/around/', 'Neighbourhood'], ['/visit/', 'Book a visit']] as const

function Header() {
  const { night, setNight } = useStore()
  const { path } = useRoute()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return (
    <header className="head" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wide head-in">
        <Link to="/" exact className="logo"><Mark />Khidki</Link>
        <nav id="nav" aria-label="Main" data-open={open || undefined}>{nav.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
        <button type="button" role="switch" aria-checked={night} className="daynight" onClick={() => setNight(!night)}>
          <span>Night</span><span className="dn-track" aria-hidden="true"><span className="dn-knob" /></span>
        </button>
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'More'}</button>
      </div>
    </header>
  )
}

function Tray() {
  const { picks, toggle, clear, note } = useStore()
  const { path } = useRoute()
  return (
    <>
      <p className="sr-only" role="status">{note}</p>
      {picks.length > 0 && path !== '/compare/' && (
        <aside className="tray" aria-label="Flats you are comparing">
          <ul>{picks.map((id) => <li key={id}><button type="button" onClick={() => toggle(id)} aria-label={`Take ${id} off the comparison`}>{id}<svg viewBox="0 0 12 12" width="11" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" /></svg></button></li>)}</ul>
          {note.startsWith('You are already') && <p>Three is the most. Take one off first.</p>}
          <button type="button" className="text-btn tray-clear" onClick={clear}>Clear</button>
          <Link to="/compare/" className="btn btn-main">{picks.length === 1 ? 'Compare, add one more' : `Compare ${picks.length} flats`}</Link>
        </aside>
      )}
    </>
  )
}

function Routes() {
  const { path } = useRoute()
  const id = /^\/flat\/(\w+)\/$/.exec(path)?.[1]
  const flat = id ? flatById(id) : undefined
  if (path === '/') return <Home />
  if (path === '/flats/') return <Flats />
  if (path === '/emi/') return <Emi />
  if (path === '/compare/') return <Compare />
  if (path === '/around/') return <Around />
  if (path === '/visit/') return <Visit />
  if (flat) return <FlatPage key={flat.id} f={flat} />
  return <main id="main" data-404><Head title="No such door"><p className="mt-3 text-xl">This page does not exist. The link may be old or mistyped.</p><Link to="/flats/" className="btn btn-main mt-6">See all flats</Link></Head></main>
}

export function App({ path }: { path: string }) {
  return (
    <Router initial={path} meta={meta}>
      <StoreProvider>
        <a href="#main" className="skip">Skip to content</a>
        <DemoBar demo="realestate" about="Khidki Residences" states={[
          { id: 'slow3d', label: '3D loads slowly' },
          { id: 'no3d', label: '3D not available' },
          { id: 'visitfail', label: 'Visit booking fails once' },
        ]} />
        <Header />
        <Routes />
        <footer className="foot">
          <div className="wrap grid gap-8 md:grid-cols-[1.4fr_1fr]">
            <div><p className="text-2xl font-medium">Khidki Residences</p><p className="mt-2 max-w-[54ch]">An invented building on a sample site in west Hyderabad. Prices, distances and availability are made up to show what a property website can do. This is not an offer, and there is no RERA registration because there is no project.</p></div>
            <ul className="flex flex-wrap content-start gap-x-6">{[...nav, ['/compare/', 'Compare'] as const].map(([to, l]) => <li key={to}><Link to={to} className="foot-link">{l}</Link></li>)}</ul>
          </div>
        </footer>
        <Tray />
      </StoreProvider>
    </Router>
  )
}
