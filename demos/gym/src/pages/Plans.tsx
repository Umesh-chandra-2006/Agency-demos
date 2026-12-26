import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { Bar } from '../Bar'
import { BAR, barKg, coachAdd, cut, listPrice, load, monthly, onBar, plateOf, startPlan, typeIds, types } from '../data'
import type { Plan } from '../data'
import { useStore } from '../store'
import { Disc } from '../ui'

const ready: { name: string; who: string; plan: Plan }[] = [
  { name: 'Just the bar', who: 'You know what you are doing and want a rack.', plan: { types: [], coach: 'none', hours: 'day', months: 1 } },
  { name: 'First year', who: 'You are new and want someone to watch your back.', plan: { types: ['strength', 'mobility'], coach: 'monthly', hours: 'all', months: 3 } },
  { name: 'Everything', who: 'You own three pairs of lifting shoes.', plan: { types: ['strength', 'engine', 'lifting', 'mobility'], coach: 'weekly', hours: 'all', months: 12 } },
]
const same = (a: Plan, b: Plan) => a.coach === b.coach && a.hours === b.hours && a.months === b.months && [...a.types].sort().join() === [...b.types].sort().join()
const list = (p: Plan) => (p.types.length ? p.types.map((t) => plateOf(t).name).join(', ') : 'None, open gym only')

export function Plans() {
  const { plan, setPlan } = useStore()
  const set = (x: Partial<Plan>) => setPlan({ ...plan, ...x })
  const off = listPrice(plan) - monthly(plan)
  return (
    <main id="main">
      <div className="plans-bar"><Bar plan={plan} /></div>
      <div className="wrap builder">
        <div>
          <h1 style={{ '--wdth': `${60 + load(plan) * 40}%` } as React.CSSProperties}>Load your plan</h1>
          <p className="mt-3 text-lg">Start with the bar: open gym from 9 am to 5 pm. Add only what you will use.</p>
          <fieldset className="opts"><legend>Classes</legend>{typeIds.map((t) => { const on = plan.types.includes(t); return <label key={t}><input type="checkbox" checked={on} onChange={() => set({ types: on ? plan.types.filter((x) => x !== t) : [...plan.types, t] })} /><Disc id={t} /><span><b>{plateOf(t).name}</b>{types[t].line}</span><em>+{rupees(types[t].price)}</em></label> })}</fieldset>
          <fieldset className="opts"><legend>Coaching</legend>{([['none', 'On your own', 'Coaches are still on the floor. Ask them things.'], ['monthly', 'Once a month', 'One hour together, and a written plan until the next one.'], ['weekly', 'Every week', 'One hour a week with the same coach.']] as const).map(([k, l, d]) => <label key={k}><input type="radio" name="coach" checked={plan.coach === k} onChange={() => set({ coach: k })} /><i className="tick" /><span><b>{l}</b>{d}</span><em>{coachAdd[k] ? `+${rupees(coachAdd[k])}` : 'Included'}</em></label>)}</fieldset>
          <fieldset className="opts"><legend>Hours</legend>{([['day', 'Quiet hours', 'Open gym 9 am to 5 pm. Classes at any time.', 0], ['all', 'All hours', 'Open gym whenever we are open.', 400]] as const).map(([k, l, d, add]) => <label key={k}><input type="radio" name="hours" checked={plan.hours === k} onChange={() => set({ hours: k })} /><i className="tick" /><span><b>{l}</b>{d}</span><em>{add ? `+${rupees(add)}` : 'Included'}</em></label>)}</fieldset>
          <fieldset className="opts"><legend>Lock it in</legend>{([[1, 'Month to month', 'Stop whenever you like.'], [3, '3 months', 'Collars on.'], [12, '12 months', 'Collars on. You can pause twice.']] as const).map(([k, l, d]) => <label key={k}><input type="radio" name="months" checked={plan.months === k} onChange={() => set({ months: k })} /><i className="tick" /><span><b>{l}</b>{d}</span><em>{cut[k] ? `${cut[k] * 100}% less` : 'Full price'}</em></label>)}</fieldset>
        </div>
        <aside className="total" aria-label="Your plan">
          <p className="total-kg">{barKg(plan)} kg</p>
          <dl><div><dt>The bar, open gym</dt><dd>{rupees(BAR)}</dd></div>
            {onBar(plan).filter((id) => id !== 'coach2').map((id) => <div key={id}><dt>{id === 'coach1' ? `Coaching, ${plan.coach === 'weekly' ? 'every week' : 'once a month'}` : plateOf(id).name}</dt><dd>{rupees(id === 'coach1' ? coachAdd[plan.coach] : id === 'hours' ? 400 : types[id as (typeof typeIds)[number]].price)}</dd></div>)}
            {off > 0 && <div><dt>{plan.months} months, {cut[plan.months] * 100}% less</dt><dd>{rupees(-off).replace('₹-', '-₹')}</dd></div>}</dl>
          <p className="total-price" aria-live="polite"><b>{rupees(monthly(plan))}</b> a month</p>
          <p className="fine">{plan.months > 1 ? `${rupees(monthly(plan) * plan.months)} over ${plan.months} months. ` : ''}GST included. No joining fee. Sample prices.</p>
          <Link to="/trial/" className="btn btn-red mt-4 w-full">Try it free first</Link>
          {!same(plan, startPlan) && <button type="button" className="text-link mt-3" onClick={() => setPlan(startPlan)}>Start again</button>}
        </aside>
      </div>
      <section className="wrap py-20"><h2>Or start from one of these</h2>
        <div className="scroll-x" role="region" aria-label="Ready made plans" tabIndex={0}><table className="cmp"><thead><tr><td />{ready.map((r) => <th scope="col" key={r.name}>{r.name}<span>{r.who}</span></th>)}</tr></thead><tbody>
          <tr><th scope="row">Classes</th>{ready.map((r) => <td key={r.name}>{list(r.plan)}</td>)}</tr>
          <tr><th scope="row">Coaching</th>{ready.map((r) => <td key={r.name}>{{ none: 'On your own', monthly: 'Once a month', weekly: 'Every week' }[r.plan.coach]}</td>)}</tr>
          <tr><th scope="row">Hours</th>{ready.map((r) => <td key={r.name}>{r.plan.hours === 'all' ? 'All hours' : '9 am to 5 pm'}</td>)}</tr>
          <tr><th scope="row">For</th>{ready.map((r) => <td key={r.name}>{r.plan.months === 1 ? 'Month to month' : `${r.plan.months} months`}</td>)}</tr>
          <tr><th scope="row">A month</th>{ready.map((r) => <td key={r.name}><b className="cmp-price">{rupees(monthly(r.plan))}</b></td>)}</tr>
          <tr><td />{ready.map((r) => <td key={r.name}><button type="button" className="btn btn-line" disabled={same(plan, r.plan)} onClick={() => { setPlan(r.plan); scrollTo({ top: 0 }) }}>{same(plan, r.plan) ? 'On the bar' : 'Load this'}<span className="sr-only">: {r.name}</span></button></td>)}</tr>
        </tbody></table></div></section>
      <section className="wrap pb-24"><h2>Before you join</h2><dl className="qa">
        <div><dt>Changing plates</dt><dd>Add or drop a class type from the first of any month, even on a 12 month plan.</dd></div>
        <div><dt>Pausing</dt><dd>Up to 30 days, twice a year, on 12 month plans. Exams, weddings and typhoid all count.</dd></div>
        <div><dt>Leaving</dt><dd>Month to month stops at the end of the month. On longer plans you pay back the discount and nothing more.</dd></div>
        <div><dt>Age</dt><dd>16 and over. Under 18 needs a parent at the first class.</dd></div></dl></section>
    </main>
  )
}
