import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { seeded, useMounted, useStored, wait } from '@shared/hooks'
import { Link, useQuery } from '@shared/router'
import { flatById, flats } from '../data'
import { useStore } from '../store'
import { Head } from '../ui'

const times = ['10:00 am', '11:30 am', '3:00 pm', '4:30 pm', '6:00 pm']
type Saved = { day: string; time: string; list: string[]; name: string }

export function Visit() {
  const q = useQuery(), mounted = useMounted()
  const { picks } = useStore()
  const [demo] = useDemoState('realestate')
  const [day, setDay] = useState(0)
  const [time, setTime] = useState('')
  const [list, setList] = useState<string[]>([])
  const [who, setWho] = useState({ name: '', phone: '' })
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [saved, setSaved, ready] = useStored<Saved | null>('realestate:visit', null)
  const tried = useRef(false)
  const done = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const id = q.get('flat')?.toUpperCase()
    setList([...new Set([...(id && flatById(id)?.status !== 'sold' && flatById(id) ? [id] : []), ...picks])].slice(0, 3))
  }, [q, picks])

  const days = mounted ? Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d }) : []
  const label = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  const taken = (i: number, t: string) => { if (!days[i]) return true; return seeded(days[i].toDateString() + t)() < 0.3 }
  const add = (id: string) => id && setList(list.includes(id) || list.length >= 3 ? list : [...list, id])

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    const x: Record<string, string> = {}
    if (!time) x.time = 'Choose a time.'
    if (who.name.trim().length < 2) x.name = 'Enter your name.'
    if (!/^(\+?91)?[6-9]\d{9}$/.test(who.phone.replace(/[\s-]/g, ''))) x.phone = 'Enter a 10 digit Indian mobile number.'
    setErrs(x); setFailed(false)
    const bad = Object.keys(x)[0]
    if (bad) { document.querySelector<HTMLElement>(bad === 'time' ? '#times input:not(:disabled)' : `#${bad}`)?.focus(); return }
    setBusy(true)
    await wait(700)
    setBusy(false)
    if (demo === 'visitfail' && !tried.current) { tried.current = true; setFailed(true); return }
    setSaved({ day: label(days[day]), time, list, name: who.name.trim() })
    scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => done.current?.focus())
  }

  if (ready && saved) return (
    <main id="main">
      <div className="page-head"><div className="wrap"><h1 ref={done} tabIndex={-1}>See you on {saved.day}</h1><p className="mt-3 text-xl">{saved.time}, at the gate on the lane side. {saved.name}, you will see {saved.list.length ? `flat ${saved.list.join(', ')}` : 'whichever flats are open'}.</p></div></div>
      <div className="wrap pb-20"><div className="max-w-[60ch]">
        <h2 className="text-2xl">Before you come</h2>
        <ul className="mt-3 list-disc pl-5"><li>Wear closed shoes. Some floors are still being finished.</li><li>Bring a tape if you have a bed or wardrobe to fit.</li><li>Come at the hour you would normally be home. That is when noise and light matter.</li></ul>
        <p className="mt-6">This was a demo booking. Nothing was sent and no one is expecting you.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/" className="btn btn-main">Back to the building</Link><button type="button" className="btn btn-line" onClick={() => setSaved(null)}>Cancel this visit</button></div>
      </div></div>
    </main>
  )
  return (
    <main id="main">
      <Head title="Come and look"><p className="mt-3 max-w-[56ch] text-lg">About 40 minutes, up to three flats. This is a demo. Nothing you enter is sent.</p></Head>
      <form className="wrap visit pb-20" noValidate onSubmit={submit}>
        <div>
          <fieldset className="pick"><legend>Day</legend>{mounted ? days.map((d, i) => <label key={i}><input type="radio" name="day" checked={day === i} onChange={() => { setDay(i); setTime('') }} /><span>{label(d)}</span></label>) : <span className="h-12" />}</fieldset>
          <fieldset className="pick mt-6" id="times" aria-describedby={errs.time ? 'time-e' : undefined}><legend>Time</legend>{times.map((t) => { const off = taken(day, t); return <label key={t} data-off={off || undefined}><input type="radio" name="time" disabled={off} checked={time === t} onChange={() => { setTime(t); setErrs({ ...errs, time: '' }) }} /><span>{t}{off && mounted && <small> full</small>}</span></label> })}</fieldset>
          {errs.time && <p className="err" id="time-e">{errs.time}</p>}
          <div className="field mt-6"><label htmlFor="add">Flats to see (up to three, optional)</label>
            <div className="chips">{list.map((id) => <button key={id} type="button" onClick={() => setList(list.filter((x) => x !== id))} aria-label={`Remove ${id}`}>{id}<svg viewBox="0 0 12 12" width="11" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" /></svg></button>)}</div>
            <select id="add" value="" disabled={list.length >= 3} onChange={(e) => add(e.target.value)}><option value="">{list.length >= 3 ? 'Three is the most for one visit' : 'Add a flat'}</option>{flats.filter((f) => f.status !== 'sold' && !list.includes(f.id)).map((f) => <option key={f.id} value={f.id}>{f.id}, {f.beds} BHK</option>)}</select></div>
        </div>
        <div>
          <div className="field"><label htmlFor="name">Your name</label><input id="name" className="text" autoComplete="name" value={who.name} aria-invalid={!!errs.name} aria-describedby={errs.name ? 'name-e' : undefined} onChange={(e) => setWho({ ...who, name: e.target.value })} />{errs.name && <p className="err" id="name-e">{errs.name}</p>}</div>
          <div className="field"><label htmlFor="phone">Mobile number</label><input id="phone" className="text" type="tel" inputMode="tel" autoComplete="tel" value={who.phone} aria-invalid={!!errs.phone} aria-describedby={errs.phone ? 'phone-e' : undefined} onChange={(e) => setWho({ ...who, phone: e.target.value })} />{errs.phone && <p className="err" id="phone-e">{errs.phone}</p>}</div>
          {failed && <div className="held-note" role="alert"><p>The booking did not go through. Your details are still here.</p><button type="button" className="btn btn-main mt-3" onClick={() => void submit()}>Try again</button></div>}
          {!failed && <button className="btn btn-main mt-2" disabled={busy}>{busy ? 'Booking...' : 'Book the visit'}</button>}
        </div>
      </form>
    </main>
  )
}
