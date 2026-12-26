import { useEffect, useState } from 'react'
import { DemoBar } from '@shared/DemoBar'
import { Link, Router, useRoute } from '@shared/router'
import { meta } from './meta'
import { StoreProvider, useStore } from './store'
import { Head } from './ui'
import { Dates } from './pages/Dates'
import { Days } from './pages/Days'
import { Here } from './pages/Here'
import { Home } from './pages/Home'
import { RoomPage } from './pages/RoomPage'
import { Rooms } from './pages/Rooms'
import { StayPage } from './pages/StayPage'

const nav = [['/rooms/', 'Rooms'], ['/dates/', 'Dates and price'], ['/days/', 'Things to do'], ['/here/', 'Getting here']] as const
const pages: Record<string, () => React.ReactNode> = { '/': Home, '/rooms/': Rooms, '/room/': RoomPage, '/dates/': Dates, '/days/': Days, '/stay/': StayPage, '/here/': Here }
function Header() {
  const { said } = useStore(), { path } = useRoute()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return (
    <header className="head" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap head-in"><Link to="/" exact className="logo">Kohra Terraces</Link>
        <nav id="nav" aria-label="Main" data-open={open || undefined}>{nav.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
        <Link to="/stay/" className="btn btn-line btn-small">Your stay</Link>
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button></div>
      <p className="sr-only" role="status">{said}</p>
    </header>
  )
}
function Page() {
  const { path } = useRoute(), P = pages[path]
  if (P) return <P />
  return <main id="main" data-404><Head title="Lost in the fog"><p>This page does not exist. The link may be old or mistyped.</p><Link to="/" className="btn btn-main mt-6">Back to the gate</Link></Head></main>
}
export function App({ path }: { path: string }) {
  return (
    <Router initial={path} meta={meta}><StoreProvider>
      <a href="#main" className="skip">Skip to content</a>
      <DemoBar demo="hotel" about="Kohra Terraces" states={[{ id: 'still', label: 'Walk as still pictures' }, { id: 'sendfail', label: 'Request fails once' }]} />
      <Header /><Page />
      <footer className="foot"><div className="wrap foot-in"><div><p className="logo">Kohra Terraces</p><p className="mt-2 max-w-[46ch]">An invented hotel on old terraced fields above Mukteshwar, Uttarakhand. Rooms, prices and dates are samples, and nothing can really be booked.</p></div>
        <ul>{[...nav, ['/stay/', 'Your stay'] as const].map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul></div></footer>
    </StoreProvider></Router>
  )
}
