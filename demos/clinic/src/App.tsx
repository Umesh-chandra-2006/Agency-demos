import { useEffect, useState } from 'react'
import { DemoBar } from '@shared/DemoBar'
import { Link, Router, useRoute } from '@shared/router'
import { meta } from './meta'
import { doctorById } from './data'
import { Flower, Icon, Page } from './ui'
import { Home } from './pages/Home'
import { Doctors } from './pages/Doctors'
import { DoctorPage } from './pages/Doctor'
import { Treatments } from './pages/Treatments'
import { Book } from './pages/Book'
import { Visit } from './pages/Visit'

const nav = [
  ['/doctors/', 'Doctors'],
  ['/treatments/', 'Treatments'],
  ['/visit/', 'Visit us'],
] as const

function Header() {
  const { path } = useRoute()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return (
    <header className="wrap site-head" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <Link to="/" className="brand" exact>
        <Flower className="size-9 text-beet" />
        <span>Sevanthi Street Clinic</span>
      </Link>
      <button type="button" className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="nav" aria-label="Main" data-open={open || undefined}>
        {nav.map(([to, label]) => (
          <Link key={to} to={to}>{label}</Link>
        ))}
        <Link to="/book/" className="btn btn-beet">Book a visit</Link>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="foot">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-2xl font-extrabold">Sevanthi Street Clinic</p>
          <p className="mt-2 max-w-[42ch]">12 Sevanthi Street, near the flower market, Coimbatore. This is a sample address on a demo website. The clinic and its doctors are invented.</p>
        </div>
        <ul className="grid content-start gap-1">
          {nav.map(([to, label]) => <li key={to}><Link to={to} className="foot-link">{label}</Link></li>)}
          <li><Link to="/book/" className="foot-link">Book a visit</Link></li>
        </ul>
        <div>
          <p>For severe or sudden symptoms</p>
          <a href="tel:112" className="mt-2 inline-flex min-h-12 items-center gap-2 text-2xl font-extrabold"><Icon name="phone" /> Call 112</a>
        </div>
      </div>
    </footer>
  )
}

function Routes() {
  const { path } = useRoute()
  const doc = path.match(/^\/doctors\/([^/]+)\/$/)
  const doctor = doc && doctorById(doc[1])
  if (path === '/') return <Home />
  if (path === '/doctors/') return <Doctors />
  if (doctor) return <DoctorPage key={doctor.id} doc={doctor} />
  if (path === '/treatments/') return <Treatments />
  if (path === '/book/') return <Book />
  if (path === '/visit/') return <Visit />
  return (
    <div data-404>
      <Page title="This page does not exist" lead="The link may be old or mistyped. You can start again from the body map.">
        <Link to="/" className="btn btn-beet mt-8">Go to the body map</Link>
      </Page>
    </div>
  )
}

export function App({ path }: { path: string }) {
  return (
    <Router initial={path} meta={meta}>
      <a href="#main" className="skip">Skip to content</a>
      <DemoBar
        demo="clinic"
        about="Sevanthi Street Clinic"
        states={[
          { id: 'slow', label: 'Slots loading slowly' },
          { id: 'full', label: 'Every slot booked' },
          { id: 'lost', label: 'Slot taken while booking' },
          { id: 'fail', label: 'Booking fails the first time' },
        ]}
      />
      <Header />
      <Routes />
      <Footer />
    </Router>
  )
}
