import { useState } from 'react'
import { useMounted } from '@shared/hooks'
import { months } from '../data'
import { Head } from '../ui'

type Leg = [string, string]
const ways: Record<string, { name: string; total: string; legs: Leg[]; tip: string }> = {
  road: { name: 'By road', total: 'About 9 hours from Delhi', legs: [['Delhi', 'Start before 6 am and you miss the worst of it.'], ['Haldwani', 'About 6 hours. Fill the tank and eat something.'], ['Bhowali', 'The hills begin. Fruit stalls on the left.'], ['Our gate', 'About 2 more hours, the last 3 km on a narrow lane.']], tip: 'Any small car makes it. After snow, call us first.' },
  rail: { name: 'By train', total: 'Overnight from Delhi, then about 2.5 hours', legs: [['Delhi', 'Take a night train.'], ['Kathgodam', 'End of the line, early morning.'], ['Our gate', 'About 60 km by taxi. We can send Mohan with the jeep.']], tip: 'Sit on the left in the taxi. That is the valley side.' },
  air: { name: 'By air', total: 'A short flight, then about 3.5 hours', legs: [['Pantnagar', 'Small airport, few flights, often fog in winter.'], ['Haldwani', 'About an hour of flat road.'], ['Our gate', 'About 2.5 hours uphill.']], tip: 'In December and January take the train instead. Fog cancels flights.' },
}
export function Here() {
  const mounted = useMounted()
  const [way, setWay] = useState('rail')
  const [pick, setPick] = useState(-1)
  const m = pick >= 0 ? pick : mounted ? new Date().getMonth() : 0
  const w = ways[way], [name, hi, lo, wet, note] = months[m]
  return (
    <main id="main">
      <Head title="Getting here"><p>The last part is on foot: 4 to 9 minutes uphill, with someone carrying your bags.</p></Head>
      <section className="wrap here">
        <div className="tabs" role="group" aria-label="Way to travel">{Object.entries(ways).map(([k, x]) => <button key={k} type="button" aria-pressed={way === k} onClick={() => setWay(k)}>{x.name}</button>)}</div>
        <div aria-live="polite"><h2 className="mt-8">{w.total}</h2><ol className="legs" key={way}>{w.legs.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol><p className="mt-6 text-xl">{w.tip}</p><p className="fine mt-2">Times are rough and for planning only.</p></div>
      </section>
      <section className="weather"><div className="wrap">
        <h2>What the month is like</h2>
        <div className="months" role="group" aria-label="Month">{months.map(([n, h, l], i) => <button key={n} type="button" aria-pressed={m === i} aria-label={`${n}, ${l} to ${h} degrees`} onClick={() => setPick(i)}><span className="mbar" style={{ '--lo': l, '--hi': h } as React.CSSProperties}><i /></span><span>{n}</span></button>)}</div>
        <div className="month-info" aria-live="polite"><p className="month-t">{lo}° to {hi}°</p><p><b>{name}.</b> {note} Rain on about {wet} {wet === 1 ? 'day' : 'days'}.</p></div>
        <p className="fine-dark">Rounded sample figures for a hill town at about 2,200 metres.</p>
      </div></section>
      <section className="wrap py-20"><h2>Pack this</h2><ul className="pack"><li>Shoes that grip. The path is stone and often wet.</li><li>A torch. We mean it about the lights going out.</li><li>One more jumper than you think, even in May.</li><li>Cash for the village. The nearest ATM is 9 km down.</li></ul></section>
    </main>
  )
}
