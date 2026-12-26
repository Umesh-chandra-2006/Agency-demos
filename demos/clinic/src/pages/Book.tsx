import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, useMounted, useStored, wait } from '@shared/hooks'
import { Link, useQuery, useRoute } from '@shared/router'
import { areaById, areas, clock, dayKey, dayName, doctorById, doctors, nextDays, nextFree, parseSlot, slotsOn } from '../data'
import type { Doctor } from '../data'
import { takeSlot, useGone, useLiveTaking } from '../live'
import { Icon, Room, Urgent } from '../ui'

const steps = ['reason', 'doctor', 'time', 'details', 'review', 'done'] as const
type Step = (typeof steps)[number]
const names: Record<Step, string> = { reason: 'Reason', doctor: 'Doctor', time: 'Time', details: 'Your details', review: 'Check', done: 'Booked' }

type Form = { forWho: 'me' | 'other'; name: string; age: string; phone: string; note: string }
const blank: Form = { forWho: 'me', name: '', age: '', phone: '', note: '' }

function check(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {}
  if (f.name.trim().length < 2) e.name = f.forWho === 'me' ? 'Enter your name.' : "Enter the patient's name."
  const age = Number(f.age)
  if (!f.age.trim() || !Number.isInteger(age) || age < 0 || age > 120) e.age = 'Enter the age in years, from 0 to 120.'
  if (!/^[6-9]\d{9}$/.test(f.phone.replace(/^\+?91(?=\d{10}$)/, '').replace(/\s/g, ''))) e.phone = 'Enter a 10 digit Indian mobile number.'
  return e
}

export function Book() {
  const q = useQuery()
  const { go } = useRoute()
  const [demo] = useDemoState('clinic')
  const mounted = useMounted()
  const gone = useGone()
  const [form, setForm] = useStored<Form>('clinic:form', blank, 'session')
  const [lost, setLost] = useState<string | null>(null)
  const [ref, setRef] = useState('')

  const area = areaById(q.get('area'))
  const slot = parseSlot(q.get('slot'))
  const doctor = slot?.doctor ?? doctorById(q.get('doctor'))
  let step = (steps.includes(q.get('step') as Step) ? q.get('step') : 'reason') as Step
  // A link that skips ahead without the needed choices goes back to the first gap.
  if (step === 'done' && !ref) step = 'reason'
  if (['details', 'review'].includes(step) && !slot) step = 'time'
  if (step === 'review' && Object.keys(check(form)).length) step = 'details'
  if (step === 'time' && !doctor) step = 'doctor'

  const to = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(location.search)
    for (const [k, v] of Object.entries(next)) v === null ? p.delete(k) : p.set(k, v)
    go('/book/?' + p)
  }

  const title = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) return void (first.current = false)
    title.current?.focus({ preventScroll: true })
  }, [step])

  const heading: Record<Step, string> = {
    reason: 'What do you need help with?',
    doctor: 'Who would you like to see?',
    time: doctor ? `When would you like to see ${doctor.name}?` : 'When would you like to come?',
    details: 'Who is the visit for?',
    review: 'Is everything right?',
    done: 'Your visit is booked',
  }
  const at = steps.indexOf(step)

  return (
    <main id="main" className="wrap pb-20 md:pt-10">
      <div className="book">
        <div className="book-main">
          {step !== 'done' && (
            <ol className="steps" aria-label="Booking steps">
              {steps.slice(0, 5).map((s, i) => (
                <li key={s} data-state={i < at ? 'past' : i === at ? 'now' : 'next'} aria-current={i === at ? 'step' : undefined}>
                  {i < at ? <button type="button" onClick={() => to({ step: s })}>{names[s]}</button> : <span>{names[s]}</span>}
                </li>
              ))}
              <li className="steps-count">{at + 1} of 5</li>
            </ol>
          )}
          <h1 ref={title} tabIndex={-1} className="h1 mt-6 max-w-[18ch] outline-none">{heading[step]}</h1>

          {step === 'reason' && (
            <Reason picked={area?.id} onPick={(id) => to({ area: id, doctor: null, slot: null })}>
              {area && (
                <>
                  {area.urgent && <Urgent />}
                  <button type="button" className="btn btn-beet mt-6" onClick={() => to({ step: 'doctor' })}>Choose a doctor</button>
                </>
              )}
            </Reason>
          )}

          {step === 'doctor' && (
            <ul className="mt-8 grid gap-3">
              {(area ? area.doctors.map((d) => doctorById(d)!) : doctors).map((d) => (
                <li key={d.id}>
                  <button type="button" className="doc-pick" onClick={() => to({ doctor: d.id, slot: null, step: 'time' })}>
                    <Room doc={d} />
                    <span className="grow">
                      <b>{d.name}</b>
                      <span>{d.role}. Speaks {d.languages.join(', ')}.</span>
                    </span>
                    <span className="doc-pick-next">
                      {rupees(d.fee)}
                      <small>{mounted ? nextLabel(d, gone, demo) : 'Checking slots'}</small>
                    </span>
                  </button>
                </li>
              ))}
              {area && <li><button type="button" className="link min-h-12" onClick={() => to({ area: null })}>Show every doctor</button></li>}
            </ul>
          )}

          {step === 'time' && doctor && (
            <Times
              doctor={doctor}
              picked={q.get('slot')}
              lost={lost}
              onPick={(id) => { setLost(null); to({ slot: id }) }}
              onNext={() => to({ step: 'details' })}
            />
          )}

          {step === 'details' && <Details form={form} setForm={setForm} onNext={() => to({ step: 'review' })} />}

          {step === 'review' && slot && (
            <Review
              form={form}
              slot={slot}
              area={area?.label}
              edit={(s) => to({ step: s })}
              onLost={() => { const id = q.get('slot')!; takeSlot(id); setLost(clock(slot.time)); to({ slot: null, step: 'time' }) }}
              onDone={() => { takeSlot(q.get('slot')!); setRef('DEMO ' + (1000 + Math.floor(Math.random() * 9000))); to({ step: 'done' }) }}
            />
          )}

          {step === 'done' && slot && <Done refNo={ref} slot={slot} form={form} reset={() => { setForm(blank); setRef('') }} />}
        </div>

        {step !== 'done' && (
          <aside className="book-side" aria-label="Your choices so far">
            <h2 className="text-lg font-extrabold">Your visit</h2>
            <dl>
              <div data-empty={!area || undefined}><dt>Reason</dt><dd>{area?.label ?? 'Not chosen'}</dd></div>
              <div data-empty={!doctor || undefined}><dt>Doctor</dt><dd>{doctor ? `${doctor.name}, room ${doctor.room}` : 'Not chosen'}</dd></div>
              <div data-empty={!slot || undefined}><dt>Time</dt><dd>{slot ? `${dayName(slot.time, true)}, ${clock(slot.time)}` : 'Not chosen'}</dd></div>
              <div data-empty={!doctor || undefined}><dt>Fee at the clinic</dt><dd>{doctor ? rupees(doctor.fee) : 'Depends on the doctor'}</dd></div>
            </dl>
            <p className="note">This is a demo. Nothing you enter is sent.</p>
          </aside>
        )}
      </div>
    </main>
  )
}

function nextLabel(d: Doctor, gone: Set<string>, demo: string) {
  const s = demo === 'full' ? undefined : nextFree(d, gone, 1)[0]
  return s ? `${dayName(s.time)}, ${clock(s.time)}` : 'Fully booked'
}

function Reason({ picked, onPick, children }: { picked?: string; onPick: (id: string) => void; children: ReactNode }) {
  return (
    <>
      <ul className="reason-grid mt-8">
        {areas.map((a) => (
          <li key={a.id}>
            <button type="button" aria-pressed={picked === a.id} onClick={() => onPick(a.id)}>{a.label}</button>
          </li>
        ))}
      </ul>
      <div aria-live="polite">{children}</div>
    </>
  )
}

function Times({ doctor, picked, lost, onPick, onNext }: { doctor: Doctor; picked: string | null; lost: string | null; onPick: (id: string) => void; onNext: () => void }) {
  const gone = useGone()
  const mounted = useMounted()
  const [demo] = useDemoState('clinic')
  const [loading, setLoading] = useState(true)
  const days = useMemo(() => (mounted ? nextDays(10) : []), [mounted])
  const [day, setDay] = useState<string | null>(null)

  useEffect(() => {
    if (!mounted) return
    const from = parseSlot(picked)?.time ?? nextFree(doctor, gone, 1)[0]?.time ?? new Date()
    setDay(dayKey(from))
  }, [mounted, doctor.id])

  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), demo === 'slow' ? 4000 : 450)
    return () => clearTimeout(t)
  }, [day, demo])

  const current = days.find((d) => dayKey(d) === day)
  const slots = useMemo(() => {
    if (!current) return []
    const s = slotsOn(doctor, current, gone)
    return demo === 'full' ? s.map((x) => ({ ...x, taken: true })) : s
  }, [current, doctor, gone, demo])
  const last = useLiveTaking(slots, picked)
  const free = slots.filter((s) => !s.taken)
  const later = demo === 'full' ? undefined : days.find((d) => day && dayKey(d) > day && slotsOn(doctor, d, gone).some((s) => !s.taken))
  const pickedHere = slots.some((s) => s.id === picked && !s.taken)

  return (
    <div className="mt-8">
      {lost && <p className="alert" role="alert"><b>{lost} was just taken by someone else.</b> Your details are saved. Pick another time to continue.</p>}
      <div className="days" role="group" aria-label="Day">
        {days.map((d) => {
          const works = Boolean(doctor.week[d.getDay()])
          return (
            <button key={dayKey(d)} type="button" aria-pressed={dayKey(d) === day} disabled={!works} onClick={() => setDay(dayKey(d))}>
              <small>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</small>
              <b>{d.getDate()}</b>
              <small>{works ? d.toLocaleDateString('en-IN', { month: 'short' }) : 'Off'}</small>
            </button>
          )
        })}
      </div>

      <div className="mt-6 min-h-[180px]" aria-busy={loading}>
        {loading || !current ? (
          <div className="slot-grid" role="status" aria-label="Loading slots">{Array.from({ length: 9 }, (_, i) => <span key={i} className="slot slot-wait" />)}</div>
        ) : free.length ? (
          <>
            {[['Morning', slots.filter((s) => s.time.getHours() < 14)], ['Evening', slots.filter((s) => s.time.getHours() >= 14)]].map(([label, list]) =>
              (list as typeof slots).length ? (
                <div key={label as string} className="mb-6">
                  <h2 className="mb-2 font-bold">{label as string}</h2>
                  <div className="slot-grid">
                    {(list as typeof slots).map((s) => (
                      <button key={s.id} type="button" className="slot" disabled={s.taken} aria-pressed={picked === s.id} data-just={last?.id === s.id || undefined} onClick={() => onPick(s.id)}>
                        {clock(s.time)}
                        {last?.id === s.id && <small>Just taken</small>}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null,
            )}
            <p className="text-soft">{free.length} free on {dayName(current, true).replace(/^T/, 't')}. Slots update while you look.</p>
          </>
        ) : (
          <div className="sheet">
            <p className="text-xl font-extrabold">{slots.length ? 'This day is fully booked' : 'No more slots this day'}</p>
            <p className="mt-1 text-soft">{later ? `The next free day is ${dayName(later, true)}.` : 'Nothing is free in the next ten days. Try another doctor who sees the same problem.'}</p>
            {later ? (
              <button type="button" className="btn btn-ink mt-4" onClick={() => setDay(dayKey(later))}>Go to {dayName(later)}</button>
            ) : (
              <Link to="/doctors/" className="btn btn-ink mt-4">See other doctors</Link>
            )}
          </div>
        )}
      </div>
      {pickedHere && !loading && (
        <div className="sticky-next">
          <button type="button" className="btn btn-beet" onClick={onNext}>Continue with {clock(parseSlot(picked)!.time)}</button>
        </div>
      )}
    </div>
  )
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="field" data-bad={error ? '' : undefined}>
      <label htmlFor={id}>{label}</label>
      {hint && <p id={id + '-hint'} className="text-soft">{hint}</p>}
      {children}
      {error && <p id={id + '-err'} className="field-err">{error}</p>}
    </div>
  )
}

function Details({ form, setForm, onNext }: { form: Form; setForm: (f: Form) => void; onNext: () => void }) {
  const [tried, setTried] = useState(false)
  const errors = tried ? check(form) : {}
  const box = useRef<HTMLFormElement>(null)
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })
  const aria = (k: keyof Form, hint?: boolean) => ({
    id: k, name: k, value: form[k], onChange: set(k),
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': [hint && k + '-hint', errors[k] && k + '-err'].filter(Boolean).join(' ') || undefined,
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    const bad = Object.keys(check(form))[0]
    if (bad) return box.current?.querySelector<HTMLElement>('#' + bad)?.focus()
    onNext()
  }
  return (
    <form ref={box} noValidate onSubmit={submit} className="mt-8 grid max-w-xl gap-6">
      <fieldset className="choice">
        <legend className="sr-only">Who is the visit for?</legend>
        {([['me', 'Me'], ['other', 'Someone I look after']] as const).map(([v, l]) => (
          <label key={v}><input type="radio" name="forWho" checked={form.forWho === v} onChange={() => setForm({ ...form, forWho: v })} />{l}</label>
        ))}
      </fieldset>
      <Field id="name" label={form.forWho === 'me' ? 'Your name' : "Patient's name"} error={errors.name}><input {...aria('name')} autoComplete={form.forWho === 'me' ? 'name' : 'off'} /></Field>
      <Field id="age" label={form.forWho === 'me' ? 'Your age' : "Patient's age"} error={errors.age}><input {...aria('age')} inputMode="numeric" className="max-w-28" /></Field>
      <Field id="phone" label="Mobile number" hint="A real clinic would send the reminder here. This demo does not." error={errors.phone}><input {...aria('phone', true)} type="tel" inputMode="tel" autoComplete="tel-national" /></Field>
      <Field id="note" label="Anything the doctor should know? (optional)"><textarea {...aria('note')} rows={3} maxLength={300} /></Field>
      <p className="note">This is a demo. Nothing you enter is sent. It stays in this browser tab until you close it.</p>
      <button className="btn btn-beet justify-self-start">Check my booking</button>
    </form>
  )
}

function Review({ form, slot, area, edit, onLost, onDone }: { form: Form; slot: { doctor: Doctor; time: Date }; area?: string; edit: (s: Step) => void; onLost: () => void; onDone: () => void }) {
  const [demo] = useDemoState('clinic')
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const tries = useRef(0)
  const confirm = async () => {
    setState('busy')
    await wait(1100)
    if (demo === 'lost' && tries.current++ === 0) return onLost()
    if (demo === 'fail' && tries.current++ === 0) return setState('failed')
    onDone()
  }
  const rows: [string, string, Step][] = [
    ['When', `${dayName(slot.time, true)}, ${clock(slot.time)}`, 'time'],
    ['Doctor', `${slot.doctor.name}, ${slot.doctor.role.toLowerCase()}, room ${slot.doctor.room}`, 'doctor'],
    ['Reason', area ?? 'Not given', 'reason'],
    ['Patient', `${form.name}, ${form.age} years`, 'details'],
    ['Mobile', form.phone, 'details'],
    ...(form.note ? ([['Note', form.note, 'details']] as [string, string, Step][]) : []),
  ]
  return (
    <div className="mt-8 max-w-2xl">
      <dl className="review sheet">
        {rows.map(([k, v, s]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {v}
              <button type="button" className="link" onClick={() => edit(s)}>Change<span className="sr-only"> {k.toLowerCase()}</span></button>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5">You pay <b>{rupees(slot.doctor.fee)}</b> at the clinic, by UPI, card or cash.</p>
      {state === 'failed' && <p className="alert mt-5" role="alert"><b>The booking did not go through.</b> Your slot and details are still here. Check your connection and try again.</p>}
      <button type="button" className="btn btn-beet mt-6" onClick={confirm} disabled={state === 'busy'} aria-live="polite">
        {state === 'busy' ? 'Booking your slot' : state === 'failed' ? 'Try again' : 'Book this visit'}
      </button>
      <p className="note mt-4">This is a demo. Nothing you enter is sent.</p>
    </div>
  )
}

function Done({ refNo, slot, form, reset }: { refNo: string; slot: { doctor: Doctor; time: Date }; form: Form; reset: () => void }) {
  const ics = () => {
    const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
    const end = new Date(slot.time.getTime() + slot.doctor.minutes * 60000)
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sevanthi Street Clinic demo//EN', 'BEGIN:VEVENT', `UID:${refNo.replace(' ', '-')}@demo.invalid`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(slot.time)}`, `DTEND:${f(end)}`, `SUMMARY:DEMO: ${slot.doctor.name}\\, Room ${slot.doctor.room}`, 'DESCRIPTION:Sample booking from a demo website. Not a real appointment.', 'LOCATION:12 Sevanthi Street\\, Coimbatore (sample address)', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }))
    Object.assign(document.createElement('a'), { href: url, download: 'clinic-visit-demo.ics' }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="ticket mt-8">
      <div className="ticket-top">
        <Room doc={slot.doctor} big />
        <div>
          <p className="text-3xl font-extrabold md:text-4xl">{clock(slot.time)}</p>
          <p className="text-xl">{dayName(slot.time, true)}</p>
        </div>
      </div>
      <div className="ticket-rest">
        <p><b>{form.name}</b> is seeing <b>{slot.doctor.name}</b>. Reference {refNo}.</p>
        <p className="mt-2 text-soft">Please come 10 minutes early with old reports and any medicines you take.</p>
        <p className="note mt-4">This was a demo booking. No appointment exists and nothing was sent.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-beet" onClick={ics}><Icon name="check" /> Add to calendar</button>
          <Link to="/book/" className="btn btn-line" onClick={reset}>Book another visit</Link>
        </div>
      </div>
    </div>
  )
}
