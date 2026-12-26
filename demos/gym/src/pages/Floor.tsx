import { useState } from 'react'
import { useMounted } from '@shared/hooks'
import { Link } from '@shared/router'
import { busy, hours, openNow, plateOf, zones } from '../data'
import type { Zone } from '../data'
import { Head } from '../ui'

const fill = (z: Zone) => (z.type ? plateOf(z.type).hex : '#FFFFFF')
const ink = (z: Zone) => (z.type ? plateOf(z.type).ink : '#17191C')
/** Equipment drawn from above. */
function Kit({ z }: { z: Zone }) {
  const s = { fill: ink(z), opacity: 0.32 }
  if (z.id === 'platforms') return <g {...s}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${4 + (i % 2) * 20} ${11 + Math.floor(i / 2) * 7.500})`}><path d="M0 2.200h16v.7H0z" /><path d="M1.500 0H3v5H1.500zM13 0h1.500v5H13z" /></g>)}</g>
  if (z.id === 'racks') return <g {...s}>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${49 + i * 8.300} 12h5.500v1h-5.500zM${49 + i * 8.300} 19h5.500v1h-5.500zM${49.700 + i * 8.300} 12h.8v8h-.8zM${53 + i * 8.300} 12h.8v8H${53 + i * 8.300}z`} />)}</g>
  if (z.id === 'turf') return <g {...s}>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${30 + i * 7.500} 28h.5v10h-.5z`} />)}</g>
  if (z.id === 'dumbbells') return <g {...s}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${66 + i * 4.600} 52h1v4h-1zM${68.500 + i * 4.600} 52h1v4h-1zM${67 + i * 4.600} 53.500h1.500v1h-1.500z`} />)}</g>
  if (z.id === 'mats') return <g {...s}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={35.500 + i * 5} y="50" width="3.200" height="8" rx=".5" />)}</g>
  return <g {...s}><path d="M3 50h12v2H3zM3 54h2v4H3zM6 54h2v4H6zM9 54h2v4H9zM12 54h2v4h-2zM19 50h9v1.500h-9zM19 53h9v1.500h-9zM19 56h9v1.500h-9z" /></g>
}
export function Floor() {
  const mounted = useMounted()
  const [on, setOn] = useState('racks')
  const now = mounted ? new Date() : null, k = now ? now.getDay() : 1
  const [end, setEnd] = useState<boolean | null>(null)
  const weekend = end ?? (now ? k === 0 || k === 6 : false)
  const z = zones.find((x) => x.id === on)!, bars = weekend ? busy.weekend : busy.weekday
  const h = now && (k === 0 || k === 6) === weekend ? now.getHours() - 6 : -1
  const lab = (i: number) => { const t = i + 6; return `${t % 12 || 12} ${t < 12 ? 'am' : 'pm'}` }
  const word = (n: number) => (n === 0 ? 'closed' : n < 35 ? 'quiet' : n < 75 ? 'busy' : 'very busy')
  return (
    <main id="main">
      <Head title="The floor" wide={98} />
      <div className="wrap floor-in">
        <svg viewBox="-1 -1 102 62" className="plan" role="group" aria-label="Floor plan. The same places are listed as buttons next to it.">
          {zones.map((q) => <g key={q.id} className="zone" data-on={on === q.id || undefined} onClick={() => setOn(q.id)}><rect x={q.x + 0.4} y={q.y + 0.4} width={q.w - 0.8} height={q.h - 0.8} fill={fill(q)} /><Kit z={q} /><text x={q.x + 3} y={q.y + 6.500} fill={ink(q)}>{q.name}</text><rect className="zone-ring" x={q.x + 0.4} y={q.y + 0.4} width={q.w - 0.8} height={q.h - 0.8} /></g>)}
          <path d="M6 60.300h9" stroke="#D4D8DA" strokeWidth="1.600" /><path d="M6 60.300h9" stroke="#17191C" strokeWidth=".4" strokeDasharray="1 1" />
        </svg>
        <div><div className="zone-btns" role="group" aria-label="Part of the floor">{zones.map((q) => <button key={q.id} type="button" aria-pressed={on === q.id} onClick={() => setOn(q.id)}>{q.name}</button>)}</div>
          <div aria-live="polite" className="zone-info"><h2>{z.name}</h2><ul className="ticks">{z.kit.map((x) => <li key={x}>{x}</li>)}</ul><p className="mt-4 text-lg">{z.note}</p>{z.type && <Link to={`/timetable/?type=${z.type}`} className="text-link mt-3 inline-block">{plateOf(z.type).name} classes here</Link>}</div></div>
      </div>
      <section className="busy"><div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4"><h2>When is it quiet?</h2><div className="seg" role="group" aria-label="Day type"><button type="button" aria-pressed={!weekend} onClick={() => setEnd(false)}>Weekday</button><button type="button" aria-pressed={weekend} onClick={() => setEnd(true)}>Weekend</button></div></div>
        <ul className="bars">{bars.map((n, i) => <li key={i} data-now={h === i || undefined}><span className="sr-only">{lab(i)}: {word(n)}</span><i aria-hidden="true" style={{ height: `${n}%` }} /><small aria-hidden="true">{i % 3 === 0 ? lab(i) : ''}</small></li>)}</ul>
        <p className="mt-4">Sample numbers for the demo. {weekend ? 'Saturday and Sunday are averaged. Gaps are when we are shut.' : 'Come at 1 pm and you can have a whole rack to yourself.'}</p>
      </div></section>
      <section className="wrap duo py-24">
        <div><h2>Open</h2><p className="mt-3 font-semibold" role="status">{now ? (openNow(now) ? 'Open right now, by your clock.' : 'Shut right now, by your clock.') : ''}</p><dl className="hours">{hours.map(([d, t]) => <div key={d}><dt>{d}</dt><dd>{t}</dd></div>)}</dl></div>
        <div><h2>House rules</h2><ul className="ticks mt-5 text-lg"><li>Put your plates back. All of them.</li><li>Chalk is free. Chalk clouds are not.</li><li>Ask before you correct a stranger's squat.</li><li>One song each. Then it goes back to the list.</li><li>If you cannot put it down quietly, use a platform.</li></ul></div>
      </section>
    </main>
  )
}
