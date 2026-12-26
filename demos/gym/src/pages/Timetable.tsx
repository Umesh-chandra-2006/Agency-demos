import { useEffect, useState } from 'react'
import { useMounted } from '@shared/hooks'
import { Link, useQuery } from '@shared/router'
import { clock, coaches, dayNames, levels, nextDate, plateOf, sessions, shortDate, typeIds, types } from '../data'
import type { Session, Type } from '../data'
import { useStore } from '../store'
import { Disc, Head } from '../ui'

const times = { all: 'Any time', am: 'Before 10 am', mid: '10 am to 5 pm', pm: 'After 5 pm' }
type T = keyof typeof times
const slot = (s: Session): T => { const h = Number(s.time.slice(0, 2)); return h < 10 ? 'am' : h < 17 ? 'mid' : 'pm' }

export function Timetable() {
  const q = useQuery(), mounted = useMounted()
  const { leftIn, wait, toggleWait } = useStore()
  const [type, setType] = useState<Type[]>([])
  const [level, setLevel] = useState('')
  const [time, setTime] = useState<T>('all')
  const [coach, setCoach] = useState('')
  const [day, setDay] = useState(0)
  const [pick, setPick] = useState('')
  useEffect(() => { const t = q.get('type') as Type; if (typeIds.includes(t)) setType([t]) }, [q])
  useEffect(() => setDay((new Date().getDay() + 6) % 7), [])
  const list = sessions.filter((s) => (!type.length || type.includes(s.type)) && (!level || s.level === level || (level === 'new' && s.level === 'any')) && (time === 'all' || slot(s) === time) && (!coach || s.coach === coach))
  const clear = () => { setType([]); setLevel(''); setTime('all'); setCoach('') }
  const chosen = list.find((s) => s.id === pick)
  const today = mounted ? (new Date().getDay() + 6) % 7 : -1
  return (
    <main id="main">
      <Head title="Timetable" wide={110} />
      <div className="wrap pb-24">
        <div className="tt-filters">
          <fieldset className="tt-types"><legend className="sr-only">Type of class</legend>{typeIds.map((t) => <label key={t}><input type="checkbox" checked={type.includes(t)} onChange={() => setType(type.includes(t) ? type.filter((x) => x !== t) : [...type, t])} /><Disc id={t} label={false} /><span>{plateOf(t).name}</span></label>)}</fieldset>
          <label className="sel">Level<select value={level} onChange={(e) => setLevel(e.target.value)}><option value="">Any level</option><option value="new">I am new</option><option value="regular">Regulars only</option></select></label>
          <label className="sel">Time<select value={time} onChange={(e) => setTime(e.target.value as T)}>{Object.entries(times).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="sel">Coach<select value={coach} onChange={(e) => setCoach(e.target.value)}><option value="">Anyone</option>{coaches.map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <p className="mt-5 font-semibold" role="status">{list.length === 1 ? '1 class' : `${list.length} classes`} a week</p>
        {list.length === 0 ? (
          <div className="panel mt-4"><h2>No class like that</h2><p className="mt-2 max-w-[50ch]">{coach && type.length ? `${coach} does not teach that at that time.` : 'Nothing in the week matches all of it.'} Drop a filter, or start again.</p><button type="button" className="btn btn-red mt-5" onClick={clear}>Show the whole week</button></div>
        ) : (
          <>
            <div className="days" role="group" aria-label="Day">{dayNames.map((d, i) => { const n = list.filter((s) => s.day === i).length; return <button key={d} type="button" aria-pressed={day === i} onClick={() => setDay(i)}><b>{d.slice(0, 3)}</b> <span>{n || ''}<span className="sr-only"> {n === 1 ? 'class' : n ? 'classes' : 'no classes'}</span></span></button> })}</div>
            <div className="week-grid">{dayNames.map((d, i) => (
              <section key={d} data-day={day === i || undefined} data-today={today === i || undefined}><h2>{d}{today === i && <small>Today</small>}</h2>
                <ul>{list.filter((s) => s.day === i).map((s) => { const left = leftIn(s); return (
                  <li key={s.id}><button type="button" className="slot" data-type={s.type} data-full={!left || undefined} aria-pressed={pick === s.id} onClick={() => setPick(pick === s.id ? '' : s.id)}>
                    <time>{clock(s.time)}</time><b>{s.name}</b><span>{s.coach}, {s.mins} min</span><span className="slot-left">{wait.includes(s.id) ? 'On waitlist' : left ? `${left} left` : 'Full'}</span></button></li>) })}
                  {!list.some((s) => s.day === i) && <li className="none">Nothing on {d}</li>}</ul></section>
            ))}</div>
          </>
        )}
      </div>
      {chosen && (
        <div className="sheet" role="region" aria-label="Chosen class"><div className="wrap sheet-in">
          <Disc id={chosen.type} label={false} />
          <div><h2>{chosen.name}</h2><p>{mounted ? shortDate(nextDate(chosen)) : dayNames[chosen.day]}, {clock(chosen.time)} with {chosen.coach}. {levels[chosen.level]}.</p><p className="sheet-what">{types[chosen.type].what}</p></div>
          <div className="sheet-do">
            {leftIn(chosen) ? (chosen.level === 'regular' ? <p className="max-w-[24ch]">For members who know the lifts. <Link to="/timetable/?type=strength" className="text-link" onClick={() => { clear(); setLevel('new') }}>See first classes</Link></p> : <Link to={`/trial/?class=${chosen.id}`} className="btn btn-red">Try this class free</Link>)
              : <button type="button" className="btn btn-line" onClick={() => toggleWait(chosen)}>{wait.includes(chosen.id) ? 'Leave the waitlist' : 'Join the waitlist'}</button>}
            {!leftIn(chosen) && wait.includes(chosen.id) && <p>You are number 3. We would message you if a place opens.</p>}
            <button type="button" className="text-link" onClick={() => setPick('')}>Close</button>
          </div></div></div>
      )}
    </main>
  )
}
