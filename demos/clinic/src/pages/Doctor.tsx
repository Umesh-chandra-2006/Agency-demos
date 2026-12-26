import { useDemoState } from '@shared/DemoBar'
import { rupees, useMounted } from '@shared/hooks'
import { Link } from '@shared/router'
import { areas, clock, dayKey, doctors, nextDays, slotsOn } from '../data'
import type { Doctor } from '../data'
import { useGone } from '../live'
import { Room, bookUrl } from '../ui'

export function DoctorPage({ doc }: { doc: Doctor }) {
  const mounted = useMounted()
  const gone = useGone()
  const [demo] = useDemoState('clinic')
  const ready = mounted && demo !== 'slow'
  const next = doctors[(doctors.indexOf(doc) + 1) % doctors.length]
  return (
    <main id="main" className="wrap pt-6 pb-20 md:pt-10">
      <Link to="/doctors/" exact className="link">All doctors</Link>
      <div className="mt-4 flex flex-wrap items-center gap-6">
        <Room doc={doc} big />
        <div>
          <h1 className="h1">{doc.name}</h1>
          <p className="text-xl">{doc.role}</p>
        </div>
      </div>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <div>
          <p className="lead">{doc.about}</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            <div><dt className="text-soft">Speaks</dt><dd className="font-bold">{doc.languages.join(', ')}</dd></div>
            <div><dt className="text-soft">Each visit</dt><dd className="font-bold">{doc.minutes} minutes</dd></div>
            <div><dt className="text-soft">Fee</dt><dd className="font-bold">{rupees(doc.fee)}</dd></div>
          </dl>
        </div>
        <div>
          <h2 className="h2">People come here for</h2>
          <ul className="mt-3 grid gap-2">{doc.sees.map((s) => <li key={s} className="text-lg">{s}</li>)}</ul>
        </div>
      </div>

      <h2 className="h1 mt-14 mb-5">This week in Room {doc.room}</h2>
      <ul className="week" aria-busy={!ready} tabIndex={0} aria-label="Slots by day">
        {(ready ? nextDays(7) : Array.from({ length: 7 }, () => null)).map((d, i) => {
          if (!d) return <li key={i}><span className="slot slot-wait" /><span className="slot slot-wait" /><span className="slot slot-wait" /></li>
          const left = slotsOn(doc, d, gone)
          const free = demo === 'full' ? [] : left.filter((s) => !s.taken)
          return (
            <li key={dayKey(d)}>
              <h3 className="text-center font-bold leading-tight">{d.toLocaleDateString('en-IN', { weekday: 'long' })}<br /><span className="font-normal">{d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span></h3>
              {free.slice(0, 5).map((s) => <Link key={s.id} to={bookUrl(doc, s)} className="slot">{clock(s.time)}</Link>)}
              {!free.length && <p className="py-2 text-center text-soft">{!doc.week[d.getDay()] ? 'Not in' : left.length ? 'Full' : 'Done for today'}</p>}
              {free.length > 5 && <Link to={bookUrl(doc)} className="link">{free.length - 5} more</Link>}
            </li>
          )
        })}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link to={bookUrl(doc)} className="btn btn-beet">Book with {doc.name}</Link>
        <Link to={`/doctors/${next.id}/`} className="link">Next room: {next.name}</Link>
      </div>
      <p className="note mt-10">Also suggested for: {areas.filter((a) => a.doctors.includes(doc.id)).map((a) => a.label.toLowerCase()).join(', ')}. {doc.name} is a sample person on a demo website.</p>
    </main>
  )
}
