import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { Bar } from '../Bar'
import { barKg, load, monthly, plateOf, typeIds, types } from '../data'
import { useStore } from '../store'
import { Disc } from '../ui'

export function Home() {
  const { plan, setPlan } = useStore()
  return (
    <main id="main">
      <section className="hero">
        <Bar plan={plan} />
        <div className="wrap hero-text">
          <h1 className="push-h" style={{ '--load': load(plan) } as React.CSSProperties}><span>Push </span><span>something </span><span>heavy</span></h1>
          <div className="hero-row">
            <fieldset className="rack"><legend>Put your classes on the bar</legend>{typeIds.map((t) => { const on = plan.types.includes(t); return (
              <label key={t}><input type="checkbox" checked={on} onChange={() => setPlan({ ...plan, types: on ? plan.types.filter((x) => x !== t) : [...plan.types, t] })} /><Disc id={t} /><span>{plateOf(t).name}</span></label>
            ) })}</fieldset>
            <div className="hero-price"><p aria-live="polite"><b>{rupees(monthly(plan))}</b> a month<span className="block">{barKg(plan)} kg on the bar{plan.types.length ? '' : '. Open gym only'}</span></p><div className="flex flex-wrap gap-3"><Link to="/trial/" className="btn btn-red">Book a free trial</Link><Link to="/plans/" className="btn btn-line">Finish the plan</Link></div></div>
          </div>
        </div>
      </section>
      <section className="wrap py-24">
        <h2>Your first week, if you have never lifted</h2>
        <ol className="week">
          <li><b>Day 1</b><p className="week-kg">20 kg</p><p>Just the bar. A coach shows you the squat, the press and how to put a weight down without drama.</p></li>
          <li><b>Day 3</b><p className="week-kg">30 kg</p><p>The same three moves with small plates. You will be sore in new places. That is normal and it passes.</p></li>
          <li><b>Day 6</b><p className="week-kg">40 kg</p><p>One more class, a bit more weight if it looks good. Then rest, eat, and decide if you like us.</p></li>
        </ol>
        <p className="mt-6 max-w-[60ch]">The numbers are an example. Your coach picks yours on the day, and starting with less than the bar is common.</p>
      </section>
      <section className="kinds"><div className="wrap">
        <h2>Four colours, four kinds of class</h2>
        <p className="mt-3 max-w-[56ch] text-lg">The colour means the same thing on the bar, on the timetable and on the floor.</p>
        <ul>{typeIds.map((t) => <li key={t}><Disc id={t} /><div><h3>{plateOf(t).name}</h3><p>{types[t].line}</p></div><p className="kinds-what">{types[t].what}</p><Link to={`/timetable/?type=${t}`} className="text-link">{plateOf(t).name} times</Link></li>)}</ul>
      </div></section>
      <section className="wrap shed py-24">
        <h2>One shed, no mirrors to pose in</h2>
        <div><p className="text-lg">Six racks, four platforms and 18 metres of turf. Beginners train at the same racks as everybody else, because the bar does not know the difference.</p><Link to="/floor/" className="btn btn-line mt-6">Look around the floor</Link></div>
      </section>
    </main>
  )
}
