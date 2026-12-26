import { useState } from 'react'
import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { flatById, monthly, price, short } from '../data'
import type { Flat } from '../data'
import { roomSize } from '../drawings'
import { sameShape } from '../Explorer'
import { plans } from '../plan'
import { SunPlan } from '../SunPlan'
import { CompareButton, StatusTag } from '../ui'

export function FlatPage({ f }: { f: Flat }) {
  const p = price(f), plan = plans[f.letter]
  const [mark, setMark] = useState('')
  const alt = sameShape(f.id)
  return (
    <main id="main">
      <div className="wrap pt-8 pb-20">
        <p><Link to={`/?floor=${f.floor}&flat=${f.id.toLowerCase()}`} className="text-link">See it in the building</Link></p>
        <div className="flat-top">
          <div>
            <h1 className="flat-no">{f.id}</h1>
            <p className="mt-3 text-xl">{f.beds} BHK on floor {f.floor}, {f.corner.toLowerCase()} corner <StatusTag s={f.status} /></p>
          </div>
          <div className="flat-buy">
            {f.status === 'sold' ? (
              <p className="text-lg">This flat is sold. {alt ? <Link to={`/flat/${alt.toLowerCase()}/`} className="text-link">Flat {alt} has the same plan and is free</Link> : 'No flat with this plan is free right now.'}</p>
            ) : (
              <>
                <p className="text-4xl font-medium">{short(p.total)}</p>
                <p>everything included, about {rupees(monthly(f))} a month</p>
                {f.status === 'held' && <p className="held-note">Another family has this on hold for up to seven days. You can still visit, and we will call if it opens up. Demo: no one will really call.</p>}
                <div className="mt-4 flex flex-wrap gap-3"><Link to={`/visit/?flat=${f.id.toLowerCase()}`} className="btn btn-main">Visit {f.id}</Link><CompareButton f={f} /></div>
              </>
            )}
          </div>
        </div>
        <div className="flat-body">
          <SunPlan letter={f.letter} mark={mark} start={f.balcony === 'East' ? 8 : 16} />
          <div>
            <h2 className="text-3xl">Rooms</h2>
            <p className="mt-1">{f.sqft.toLocaleString('en-IN')} sq ft carpet area. Point at a room to find it on the plan.</p>
            <ul className="rooms" onPointerLeave={() => setMark('')}>
              {plan.rooms.map((r) => (
                <li key={r.name}><button type="button" aria-pressed={mark === r.name} onPointerEnter={(e) => e.pointerType === 'mouse' && setMark(r.name)} onFocus={() => setMark(r.name)} onClick={() => setMark(r.name)}><span>{r.name}</span><span className="tabular-nums">{roomSize(r)}</span></button></li>
              ))}
            </ul>
            <dl className="facts">
              <div><dt>Balcony faces</dt><dd>{f.balcony}</dd></div>
              <div><dt>Main door faces</dt><dd>{f.balcony === 'East' ? 'West' : 'East'}</dd></div>
              <div><dt>Bedrooms look</dt><dd>{f.letter === 'A' || f.letter === 'B' ? 'North, away from the road' : 'South, over the entrance'}</dd></div>
            </dl>
          </div>
        </div>
        {f.status !== 'sold' && (
          <section className="mt-16 max-w-2xl">
            <h2 className="text-3xl">What you pay</h2>
            <dl className="bill mt-4">
              <div><dt>Home, {f.sqft.toLocaleString('en-IN')} sq ft at {rupees(f.rate)}</dt><dd>{rupees(p.home)}</dd></div>
              <div><dt>Covered parking{f.beds === 3 ? ', two cars' : ''}</dt><dd>{rupees(p.parking)}</dd></div>
              <div><dt>Club room, once</dt><dd>{rupees(p.club)}</dd></div>
              <div><dt>GST, 5%</dt><dd>{rupees(p.gst)}</dd></div>
              <div><dt>Stamp duty and registration, 7.5%</dt><dd>{rupees(p.duty)}</dd></div>
              <div className="bill-total"><dt>Everything</dt><dd>{rupees(p.total)}</dd></div>
            </dl>
            <p className="fine mt-3">Sample prices and tax rates on a demo website.</p>
            <Link to={`/emi/?flat=${f.id.toLowerCase()}`} className="btn btn-line mt-5">Work out the monthly payment</Link>
          </section>
        )}
        <nav className="same" aria-label="Same plan on other floors">
          <h2 className="text-2xl">Same plan, other floors</h2>
          <ul>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => { const x = flatById(`${n}${f.letter}`)!; return <li key={n}><Link to={`/flat/${x.id.toLowerCase()}/`} data-s={x.status}>{x.id}<span>{x.status === 'free' ? short(price(x).total) : x.status === 'held' ? 'On hold' : 'Sold'}</span></Link></li> })}</ul>
        </nav>
      </div>
    </main>
  )
}
