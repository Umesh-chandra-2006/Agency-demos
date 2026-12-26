import { useState } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, useMounted } from '@shared/hooks'
import { Link } from '@shared/router'
import { areaById, areas, dayKey, doctors, nextDays, nextFree, slotsOn } from '../data'
import type { Doctor, Slot } from '../data'
import { useGone } from '../live'
import { Page, Room, SlotLinks, Urgent } from '../ui'

const languages = [...new Set(doctors.flatMap((d) => d.languages))]
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function Doctors() {
  const [area, setArea] = useState('')
  const [lang, setLang] = useState('')
  const [day, setDay] = useState(0)
  const mounted = useMounted()
  const gone = useGone()
  const [demo] = useDemoState('clinic')
  const match = (d: Doctor, skip = '') =>
    (skip === 'area' || !area || areaById(area)!.doctors.includes(d.id)) && (skip === 'lang' || !lang || d.languages.includes(lang)) && (skip === 'day' || !day || Boolean(d.week[day]))
  const list = doctors.filter((d) => match(d))

  const slotsFor = (d: Doctor): Slot[] => {
    if (!mounted || demo === 'full') return []
    if (!day) return nextFree(d, gone)
    return nextDays(14).filter((x) => x.getDay() === day).flatMap((x) => slotsOn(d, x, gone)).filter((s) => !s.taken).slice(0, 3)
  }
  const relax = [
    { on: area, k: 'area', label: 'Any problem', go: () => setArea('') },
    { on: lang, k: 'lang', label: 'Any language', go: () => setLang('') },
    { on: day, k: 'day', label: 'Any day', go: () => setDay(0) },
  ].filter((r) => r.on && doctors.some((d) => match(d, r.k)))

  const radio = (name: string, value: string | number, current: string | number, set: () => void, label: string) => (
    <label key={value} className="chip"><input type="radio" name={name} checked={value === current} onChange={set} />{label}</label>
  )

  return (
    <Page title="Find your doctor" lead="Eight people, eight rooms. Tell us what matters to you and we will narrow it down.">
      <form className="filters" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="area" className="block">Problem</label>
          <select id="area" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">Any problem</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </div>
        <fieldset>
          <legend>Language</legend>
          <div className="chips">{radio('lang', '', lang, () => setLang(''), 'Any')}{languages.map((l) => radio('lang', l, lang, () => setLang(l), l))}</div>
        </fieldset>
        <fieldset>
          <legend>Day</legend>
          <div className="chips">{radio('day', 0, day, () => setDay(0), 'Any')}{weekdays.map((w, i) => radio('day', i + 1, day, () => setDay(i + 1), w))}</div>
        </fieldset>
      </form>

      {areaById(area)?.urgent && <Urgent />}
      <p className="mt-8 mb-3 font-bold" role="status">{list.length === 1 ? '1 doctor' : `${list.length} doctors`}</p>
      {list.length ? (
        <ul className="grid gap-3">
          {list.map((d) => (
            <li key={d.id} className="doc-row">
              <Room doc={d} />
              <div>
                <h2 className="h2"><Link to={`/doctors/${d.id}/`} className="underline decoration-2 underline-offset-4">{d.name}</Link></h2>
                <p>{d.role}, {rupees(d.fee)}</p>
                <p className="text-soft">Speaks {d.languages.join(', ')}</p>
              </div>
              <SlotLinks key={mounted ? dayKey(new Date()) : 'x'} doc={d} area={area} slots={slotsFor(d)} ready={mounted && demo !== 'slow'} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="sheet">
          <p className="h2">No doctor matches all three</p>
          <p className="mt-2 text-soft">{relax.length ? 'Changing one of these will show someone.' : 'Clear the filters to see everyone.'}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {relax.map((r) => <button key={r.k} type="button" className="btn btn-ink" onClick={r.go}>{r.label}</button>)}
            <button type="button" className="btn btn-line" onClick={() => { setArea(''); setLang(''); setDay(0) }}>Clear all</button>
          </div>
        </div>
      )}
      <p className="note mt-8">These are sample doctors on a demo website. For severe or sudden symptoms, call 112.</p>
    </Page>
  )
}
