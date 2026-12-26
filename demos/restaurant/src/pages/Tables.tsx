import { useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { seeded, useMounted, wait } from '@shared/hooks'
import { Link } from '@shared/router'
import { Room, TableShape, halfWidth, tables, zones } from '../floor'
import type { Zone } from '../floor'
import { useOrder } from '../store'
import { Head, Stepper } from '../ui'

const lunch = ['12:00 pm', '12:45 pm', '1:30 pm', '2:15 pm']
const dinner = ['7:00 pm', '7:45 pm', '8:30 pm', '9:15 pm']
const hourOf = (t: string) => { const [h, m] = t.split(/[: ]/).map(Number); return (h % 12) + (t.endsWith('pm') ? 12 : 0) + m / 60 }

export function Tables() {
  const mounted = useMounted()
  const { booking, setBooking } = useOrder()
  const [demo] = useDemoState('restaurant')
  const [people, setPeople] = useState(2)
  const [dayI, setDay] = useState(0)
  const [time, setTime] = useState<string | null>(null)
  const [zone, setZone] = useState<Zone | 'any'>('any')
  const [pick, setPick] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [lost, setLost] = useState<number[]>([])
  const fails = useRef(0)

  const days = useMemo(() => {
    if (!mounted) return []
    const now = new Date()
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
      const slots = [...lunch, ...(d.getDay() === 0 ? [] : dinner)].filter((t) => i > 0 || hourOf(t) > now.getHours() + now.getMinutes() / 60 + 0.5)
      return { d, slots, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'long' }) }
    }).filter((x) => x.slots.length)
  }, [mounted])
  const day = days[Math.min(dayI, days.length - 1)]
  const at = day ? (time && day.slots.includes(time) ? time : day.slots[0]) : null

  const status = (id: number) => {
    const t = tables.find((x) => x.id === id)!
    if (!day || !at) return 'wait'
    if (lost.includes(id) || seeded(id + day.d.toDateString() + at)() < 0.38) return 'taken'
    if (t.seats < people) return 'small'
    if (zone !== 'any' && t.zone !== zone) return 'other'
    return 'free'
  }
  const free = tables.filter((t) => status(t.id) === 'free')
  const chosen = pick && ['free', 'other'].includes(status(pick)) ? tables.find((t) => t.id === pick)! : null
  const say = { free: 'free', taken: 'taken', small: 'too small', other: 'free, not in the area you asked for', wait: 'checking' }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (name.trim().length < 2) return document.getElementById('tname')?.focus()
    setBusy(true)
    await wait(800)
    setBusy(false)
    if (demo === 'taken' && fails.current++ === 0) { setLost([...lost, chosen!.id]); setPick(null); return }
    setBooking({ table: chosen!.id, day: day!.label, time: at!, people, name: name.trim() })
  }

  if (booking)
    return (
      <main id="main"><Head title={`Table ${booking.table} is yours`}>
        <p className="mt-4 text-2xl">{booking.day} at {booking.time}, for {booking.people} {booking.people === 1 ? 'person' : 'people'}, under {booking.name}.</p>
        <p className="mt-2 max-w-[52ch]">We hold tables for 15 minutes. This was a demo booking, so no table is really held and nothing was sent.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link to="/" className="btn btn-red">Fill your leaf before you come</Link><button type="button" className="btn btn-plain" onClick={() => { setBooking(null); setPick(null) }}>Give up the table</button></div>
      </Head></main>
    )

  return (
    <main id="main">
      <Head title="Pick your table" />
      <div className="wrap tables">
        <form className="table-ask" onSubmit={(e) => e.preventDefault()}>
          <div className="flex items-center justify-between gap-4"><span className="font-bold">People</span><Stepper value={people} onChange={(n) => setPeople(Math.min(8, n))} name="people" min={1} /></div>
          <fieldset className="picks tight"><legend>Day</legend>{days.map((d, i) => <label key={d.label}><input type="radio" name="day" checked={day === d} onChange={() => { setDay(i); setLost([]) }} />{d.label}</label>)}</fieldset>
          <fieldset className="picks tight"><legend>Time</legend>{(day?.slots ?? []).map((t) => <label key={t}><input type="radio" name="time" checked={at === t} onChange={() => setTime(t)} />{t}</label>)}</fieldset>
          <fieldset className="picks tight"><legend>Where</legend>{(['any', 'window', 'fan', 'kitchen'] as const).map((z) => <label key={z}><input type="radio" name="zone" checked={zone === z} onChange={() => setZone(z)} />{z === 'any' ? 'Anywhere' : zones[z]}</label>)}</fieldset>
        </form>
        <div className="min-w-0">
          <p className="mb-3 text-xl font-bold" role="status">{!day ? 'Checking tables' : free.length ? `${free.length} ${free.length === 1 ? 'table' : 'tables'} free` : people > 6 ? 'No table that big is free. Try another time.' : 'Nothing free there. Try another time or anywhere.'}</p>
          {lost.length > 0 && <p className="alert" role="alert">Table {lost[lost.length - 1]} was just taken. Everything else on the plan is up to date, so please pick another.</p>}
          <div className="floor-scroll" tabIndex={0} role="region" aria-label="Floor plan">
            <Room label="Tables">
              {tables.map((t) => {
                const s = status(t.id)
                const on = chosen?.id === t.id
                const off = s === 'taken' || s === 'small' || s === 'wait'
                return (
                  <g key={t.id} role="button" tabIndex={off ? -1 : 0} aria-disabled={off || undefined} aria-pressed={on} aria-label={`Table ${t.id}, ${t.seats} seats, ${zones[t.zone].toLowerCase()}, ${say[s]}`} className="table" data-s={s}
                    onClick={() => !off && setPick(on ? null : t.id)} onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !off) { e.preventDefault(); setPick(on ? null : t.id) } }}>
                    <rect x={t.x - halfWidth(t) - 24} y={t.y - 72} width={halfWidth(t) * 2 + 48} height="144" rx="10" className="table-hit" />
                    <TableShape t={t} sit={on ? people : 0} />
                  </g>
                )
              })}
            </Room>
          </div>
          <ul className="key"><li data-s="free">Free</li><li data-s="on">Yours</li><li data-s="taken">Taken or too small</li></ul>
          <div aria-live="polite">
            {chosen ? (
              <form className="table-book" onSubmit={submit} noValidate>
                <div><h2 className="sign text-4xl">Table {chosen.id}</h2><p>{zones[chosen.zone]}, {chosen.seats} seats. {day!.label} at {at}.</p></div>
                <div className="grow">
                  <label htmlFor="tname" className="font-bold">Name for the table</label>
                  <input id="tname" className="box" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" aria-invalid={(tried && name.trim().length < 2) || undefined} aria-describedby="tname-note" />
                  <p id="tname-note" className="mt-2">{tried && name.trim().length < 2 ? <b className="text-chilli">Enter a name so we can call you.</b> : 'This is a demo. Nothing you enter is sent.'}</p>
                </div>
                <button className="btn btn-red" disabled={busy}>{busy ? 'Holding the table' : `Book table ${chosen.id}`}</button>
              </form>
            ) : <p className="mt-4 text-lg">Tap a free table to book it.</p>}
          </div>
        </div>
      </div>
    </main>
  )
}
