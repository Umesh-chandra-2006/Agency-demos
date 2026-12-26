import { useEffect, useState } from 'react'
import { DemoBar } from '@shared/DemoBar'
import { rupees } from '@shared/hooks'
import { Link, Router, useRoute } from '@shared/router'
import { Customise } from './Customise'
import { meta } from './meta'
import { OrderProvider, useOrder } from './store'
import { Head } from './ui'
import { Home } from './pages/Home'
import { Menu } from './pages/Menu'
import { Tables } from './pages/Tables'
import { Order } from './pages/Order'
import { About } from './pages/About'

const nav = [['/menu/', 'Menu'], ['/tables/', 'Tables'], ['/about/', 'Our kitchen']] as const

function Header() {
  const { count, total } = useOrder()
  const { path } = useRoute()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return (
    <header className="head" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap head-in">
        <Link to="/" exact className="logo">Erivu<span> Canteen</span></Link>
        <nav id="nav" aria-label="Main" data-open={open || undefined}>{nav.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
        <Link to="/order/" className="leaf-btn">{count ? <><span className="tabular-nums">{rupees(total)}</span> on your leaf</> : 'Your leaf'}</Link>
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'More'}</button>
      </div>
    </header>
  )
}

function Routes() {
  const { path } = useRoute()
  if (path === '/') return <Home />
  if (path === '/menu/') return <Menu />
  if (path === '/tables/') return <Tables />
  if (path === '/order/') return <Order />
  if (path === '/about/') return <About />
  return <main id="main" data-404><Head title="Nothing is served here"><p className="mt-3 text-xl">This page does not exist. The link may be old or mistyped.</p><Link to="/menu/" className="btn btn-red mt-6">See the menu</Link></Head></main>
}

export function App({ path }: { path: string }) {
  return (
    <Router initial={path} meta={meta}>
      <OrderProvider>
        <a href="#main" className="skip">Skip to content</a>
        <DemoBar demo="restaurant" about="Erivu Canteen" states={[
          { id: 'soldout', label: 'Some dishes sold out' },
          { id: 'taken', label: 'Table taken while booking' },
          { id: 'nocopy', label: 'Browser blocks copying' },
        ]} />
        <Header />
        <Routes />
        <footer className="foot">
          <div className="wrap grid gap-8 md:grid-cols-[1.5fr_1fr]">
            <div>
              <p className="sign text-4xl">Erivu Canteen</p>
              <p className="mt-2 max-w-[48ch]">Boat Jetty Lane, Mattancherry side, Kochi. An invented canteen at a sample address, made to show what a restaurant website can do.</p>
            </div>
            <ul className="flex flex-wrap content-start gap-x-6">{[...nav, ['/order/', 'Your leaf'] as const].map(([to, l]) => <li key={to}><Link to={to} className="foot-link">{l}</Link></li>)}</ul>
          </div>
        </footer>
        <Customise />
      </OrderProvider>
    </Router>
  )
}
