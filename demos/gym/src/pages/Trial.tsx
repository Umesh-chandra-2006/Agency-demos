import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { useMounted, wait } from '@shared/hooks'
import { Link, useQuery } from '@shared/router'
import { clock, goals, levels, nextDate, plateOf, sessions, shortDate } from '../data'
import type { Session } from '../data'
import { useStore } from '../store'
import { Disc, Head } from '../ui'

const byId = (id: string | null) => sessions.find((s) => s.id === id)
const steps = ['Goal', 'Class', 'You']
export function TrialPage() {
  const q = useQuery(), mounted = useMounted()
  const { trial, setTrial, ready, leftIn } = useStore()
  const [demo] = useDemoState('gym')
  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState('')
  const [cls, setCls] = useState<Session>()
  const [v, setV] = useState({ name: '', phone: '', note: '' })
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const tried = useRef(false), head = useRef<HTMLHeadingElement>(null)
  useEffect(() => { const s = byId(q.get('class')); if (s && s.level !== 'regular' && leftIn(s)) { setCls(s); setStep((n) => (n === 0 ? 2 : n)) } }, [q]) // eslint-disable-line
  const go = (n: number) => { setStep(n); setErrs({}); requestAnimationFrame(() => head.current?.focus({ preventScroll: true })) }
  const g = goals.find((x) => x.id === goal)
  const fits = mounted ? sessions.filter((s) => (!g?.type || s.type === g.type) && s.level !== 'regular' && (g?.type || s.level === 'new')).map((s) => ({ s, d: nextDate(s) })).sort((a, b) => +a.d - +b.d) : []
  const open = fits.filter((x) => leftIn(x.s))

  async function send(e?: FormEvent) {
    e?.preventDefault()
    const x: Record<string, string> = {}
    if (v.name.trim().length < 2) x.name = 'Enter your name.'
    if (!/^(\+?91)?[6-9]\d{9}$/.test(v.phone.replace(/[\s-]/g, ''))) x.phone = 'Enter a 10 digit Indian mobile number.'
    setErrs(x); setFailed(false)
    if (Object.keys(x).length) { document.getElementById(x.name ? 't-name' : 't-phone')?.focus(); return }
    setBusy(true); await wait(800); setBusy(false)
    if (demo === 'trialfail' && !tried.current) { tried.current = true; setFailed(true); return }
    setTrial({ goal, session: cls!.id, date: nextDate(cls!).toISOString(), name: v.name.trim() }); scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.setAttribute('tabindex', '-1')); requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus())
  }

  const booked = trial && byId(trial.session)
  if (ready && trial && booked) return (
    <main id="main"><Head title={`See you, ${trial.name.split(' ')[0]}`}><p className="mt-3 text-xl">{booked.name}, {shortDate(new Date(trial.date))}, {clock(booked.time)}, with {booked.coach}.</p></Head>
      <div className="wrap booked pb-24"><Disc id={booked.type} /><div><h2>Bring this</h2><ul className="ticks"><li>Flat shoes. Old canvas ones beat running shoes.</li><li>Water and a small towel.</li><li>Something you can squat in without thinking about it.</li></ul><p className="mt-5">Come 10 minutes early. The class takes {booked.mins} minutes and costs nothing.</p><p className="note mt-5">This is a demo. Nothing was sent and no place is held. The booking is saved only in this browser.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/plans/" className="btn btn-red">Look at plans</Link><button type="button" className="btn btn-line" onClick={() => { setTrial(null); setStep(0); setCls(undefined) }}>Cancel this trial</button></div></div></div></main>
  )
  return (
    <main id="main">
      <Head title="One class, free" wide={76}><p className="mt-3 max-w-[50ch] text-lg">No card and no sales call. This is a demo, so nothing you enter is sent.</p></Head>
      <div className="wrap trial pb-24">
        <ol className="steps" aria-label="Steps">{steps.map((s, i) => <li key={s} aria-current={step === i ? 'step' : undefined} data-done={i < step || undefined}>{i < step ? <button type="button" onClick={() => go(i)}>{s}<span className="sr-only">, change</span></button> : <span>{s}</span>}<small>{i === 0 && step > 0 ? g?.label ?? 'Skipped' : i === 1 && step > 1 && cls ? `${cls.name}, ${dayTime(cls)}` : ''}</small></li>)}</ol>
        <div>
          {step === 0 && <><h2 ref={head} tabIndex={-1}>What do you want from this?</h2><div className="goals">{goals.map((x) => <button key={x.id} type="button" aria-pressed={goal === x.id} onClick={() => { setGoal(x.id); go(1) }}>{x.type ? <Disc id={x.type} label={false} /> : <i className="blank" />}<b>{x.label}</b><span>{x.note}</span></button>)}</div></>}
          {step === 1 && <><h2 ref={head} tabIndex={-1}>Pick a class</h2><p className="mt-2 max-w-[56ch]">{g?.type ? `${plateOf(g.type).name} classes` : 'Classes'} in the next seven days that work for a first timer.</p>
            {open.length ? <ul className="picks">{open.slice(0, 8).map(({ s, d }) => <li key={s.id}><button type="button" aria-pressed={cls?.id === s.id} data-type={s.type} onClick={() => { setCls(s); go(2) }}><b>{shortDate(d)}, {clock(s.time)}</b><span>{s.name} with {s.coach}</span><small>{levels[s.level]}. {s.left} left</small></button></li>)}</ul>
              : <div className="panel mt-5"><h3>Every class this week is full</h3><p className="mt-2">Join a waitlist from the timetable, or try a different goal.</p><div className="mt-4 flex flex-wrap gap-3"><Link to="/timetable/" className="btn btn-red">Open the timetable</Link><button type="button" className="btn btn-line" onClick={() => go(0)}>Change goal</button></div></div>}</>}
          {step === 2 && cls && <form noValidate onSubmit={send}><h2 ref={head} tabIndex={-1}>Who is coming?</h2>
            <p className="chosen" data-type={cls.type}><b>{cls.name}</b> {mounted && `${shortDate(nextDate(cls))}, `}{clock(cls.time)} with {cls.coach} <button type="button" className="text-link" onClick={() => go(1)}>Change</button></p>
            <div className="field"><label htmlFor="t-name">Name</label><input id="t-name" autoComplete="name" value={v.name} aria-invalid={!!errs.name} aria-describedby={errs.name ? 'e-name' : undefined} onChange={(e) => setV({ ...v, name: e.target.value })} />{errs.name && <p className="err" id="e-name">{errs.name}</p>}</div>
            <div className="field"><label htmlFor="t-phone">Mobile number</label><input id="t-phone" autoComplete="tel" inputMode="tel" value={v.phone} aria-invalid={!!errs.phone} aria-describedby={errs.phone ? 'e-phone' : undefined} onChange={(e) => setV({ ...v, phone: e.target.value })} />{errs.phone && <p className="err" id="e-phone">{errs.phone}</p>}</div>
            <div className="field"><label htmlFor="t-note">Anything that hurts? (optional)</label><textarea id="t-note" rows={3} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /></div>
            {failed ? <div className="panel mt-6" role="alert"><p>The booking did not go through. What you typed is still here.</p><button type="button" className="btn btn-red mt-3" onClick={() => void send()}>Try again</button></div> : <button className="btn btn-red mt-6" disabled={busy}>{busy ? 'Booking the demo trial...' : 'Book the demo trial'}</button>}
          </form>}
        </div>
      </div>
    </main>
  )
}
const dayTime = (s: Session) => `${s.id.slice(0, 1).toUpperCase()}${s.id.slice(1, 3)} ${clock(s.time)}`
