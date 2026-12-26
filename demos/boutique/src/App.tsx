import { useEffect, useState } from 'react'
import { DemoBar } from '@shared/DemoBar'
import { Link, Router, useRoute } from '@shared/router'
import { byId } from './data'
import { meta } from './meta'
import { StoreProvider, useStore } from './store'
import { Head } from './ui'
import { Home } from './pages/Home'
import { Shop } from './pages/Shop'
import { PiecePage } from './pages/Piece'
import { OutfitPage } from './pages/Outfit'
import { Size } from './pages/Size'
import { Wishlist } from './pages/Wishlist'
import { Bag } from './pages/Bag'

const nav = [['/shop/', 'Shop'], ['/outfit/', 'Build an outfit'], ['/size/', 'Find your size'], ['/wishlist/', 'Wishlist']] as const

function Header() {
  const { count, said } = useStore()
  const { path } = useRoute()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return (
    <header className="head" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap head-in">
        <Link to="/" exact className="logo">Ulta Pallu</Link>
        <nav id="nav" aria-label="Main" data-open={open || undefined}>{nav.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
        <Link to="/bag/" className="bag-btn">Bag{count > 0 && <span className="bag-n">{count}</span>}</Link>
        <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'More'}</button>
      </div>
      <p className="sr-only" role="status">{said}</p>
    </header>
  )
}
function Routes() {
  const { path } = useRoute()
  const id = /^\/piece\/([\w-]+)\/$/.exec(path)?.[1], piece = id ? byId(id) : undefined
  if (path === '/') return <Home />
  if (path === '/shop/') return <Shop />
  if (path === '/outfit/') return <OutfitPage />
  if (path === '/size/') return <Size />
  if (path === '/wishlist/') return <Wishlist />
  if (path === '/bag/') return <Bag />
  if (piece) return <PiecePage key={piece.id} p={piece} />
  return <main id="main" data-404><Head title="Nothing on this hanger"><p className="mt-3 text-xl">This page does not exist. The link may be old or mistyped.</p><Link to="/shop/" className="btn btn-main mt-6">Go to the shop</Link></Head></main>
}
export function App({ path }: { path: string }) {
  return (
    <Router initial={path} meta={meta}>
      <StoreProvider>
        <a href="#main" className="skip">Skip to content</a>
        <DemoBar demo="boutique" about="Ulta Pallu" states={[
          { id: 'soldout', label: 'Most sizes sold out' },
          { id: 'slow', label: 'Shop loads slowly' },
          { id: 'payfail', label: 'Checkout fails once' },
        ]} />
        <Header />
        <Routes />
        <footer className="foot">
          <div className="wrap grid gap-10 md:grid-cols-[1.5fr_1fr]">
            <div>
              <p className="serif text-4xl">Ulta Pallu</p>
              <p className="mt-3 max-w-[56ch]">An invented boutique in Jaipur. The clothes, prices and stock are samples, and nothing can really be bought.</p>
              <p className="mt-3 max-w-[56ch]">Lookbook photos show old Indian textiles and jewellery from the <a href="https://www.clevelandart.org/open-access" className="foot-in">Cleveland Museum of Art open access collection</a> (CC0). They are not our products.</p>
            </div>
            <ul className="flex flex-wrap content-start gap-x-6">{[...nav, ['/bag/', 'Bag'] as const].map(([to, l]) => <li key={to}><Link to={to} className="foot-link">{l}</Link></li>)}</ul>
          </div>
        </footer>
      </StoreProvider>
    </Router>
  )
}
