import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { flatById, monthly, price, short } from '../data'
import { Explorer } from '../Explorer'
import { SunPlan } from '../SunPlan'

export function Home() {
  const f = flatById('7C')!, p = price(f)
  return (
    <main id="main">
      <Explorer />
      <section className="wrap split py-20">
        <div>
          <h2>See the sun before you see the flat</h2>
          <p className="mt-4 max-w-[46ch] text-lg">Move the hour and watch light cross the floor of 6D. Every flat page has this, so you know which bedroom wakes up bright and which balcony is too hot for tea at four.</p>
          <Link to="/flat/6d/" className="btn btn-main mt-6">Open flat 6D</Link>
        </div>
        <SunPlan letter="D" start={8} />
      </section>
      <section className="band">
        <div className="wrap split py-20">
          <div>
            <h2>The price on the board is the price you pay</h2>
            <p className="mt-4 max-w-[46ch] text-lg">Parking, GST and registration are in the total from the start. Here is flat {f.id}, a {f.beds} BHK, line by line.</p>
            <Link to={`/emi/?flat=${f.id.toLowerCase()}`} className="btn btn-line mt-6">Work out the monthly payment</Link>
          </div>
          <dl className="bill">
            <div><dt>Home, {f.sqft.toLocaleString('en-IN')} sq ft at {rupees(f.rate)}</dt><dd>{rupees(p.home)}</dd></div>
            <div><dt>Covered parking and club room</dt><dd>{rupees(p.parking + p.club)}</dd></div>
            <div><dt>GST, 5%</dt><dd>{rupees(p.gst)}</dd></div>
            <div><dt>Stamp duty and registration, 7.5%</dt><dd>{rupees(p.duty)}</dd></div>
            <div className="bill-total"><dt>Everything</dt><dd>{short(p.total)}</dd></div>
            <div><dt>Or, with 25% down</dt><dd>{rupees(monthly(f))} a month</dd></div>
          </dl>
        </div>
      </section>
      <section className="wrap py-20">
        <h2>What is shared, and what is not</h2>
        <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-[1.3fr_1fr_1fr]">
          <div><h3>Two flats share one wall, never a bedroom wall</h3><p className="mt-2">Living rooms sit back to back in the middle. All bedrooms are on the outer sides, with a window of their own.</p></div>
          <div><h3>Four doors to a lobby</h3><p className="mt-2">Two lifts and one wide stair. The lobby has windows at both ends, so it does not need lights by day.</p></div>
          <div><h3>Nobody lives at road level</h3><p className="mt-2">The ground floor is parking and a covered place to sit. Homes start one storey up.</p></div>
        </div>
        <p className="mt-12 text-lg">Want to walk through it? <Link to="/visit/" className="text-link">Book a site visit</Link> or <Link to="/around/" className="text-link">look around the neighbourhood</Link>.</p>
      </section>
    </main>
  )
}
