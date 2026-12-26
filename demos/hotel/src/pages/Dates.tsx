import { useEffect, useState } from 'react'
import { rupees, useMounted } from '@shared/hooks'
import { Link } from '@shared/router'
import { add, day, key, meals, nice, planCost, price, rate, roomIds, rooms, season, soldOut, trouble, weekend } from '../data'
import { useStore } from '../store'
import { Choice, Head, StayBar } from '../ui'

export function Dates() {
  const mounted = useMounted()
  const { stay, set, ready } = useStore()
  const [shift, setShift] = useState(0)
  const [hover, setHover] = useState('')
  const [focus, setFocus] = useState('')
  const today = mounted ? key(new Date()) : ''
  useEffect(() => { if (ready && today && stay.from && stay.from < today) set({ from: '', to: '' }) }, [ready, today]) // eslint-disable-line
  const picking = stay.from && !stay.to, last = today ? add(today, 300) : ''
  const pick = (k: string) => { if (picking && k > stay.from) set({ to: k }); else set({ from: k, to: '' }); setHover('') }
  const end = stay.to || (picking && hover > stay.from ? hover : '')
  const p = price(stay), bad = trouble(stay), guests = Array.from({ length: rooms[stay.room].sleeps }, (_, i) => i + 1)
  // The first free run of the same length after the chosen dates.
  const other = (() => { if (!bad || !stay.to) return null; const n = Math.max(p.ns.length, 2); for (let i = 1; i < 60; i++) { const s = { ...stay, from: add(stay.from, i), to: add(stay.from, i + n) }; if (!trouble(s)) return s } return null })()
  const base = mounted ? new Date() : null
  const monthsShown = base ? [0, 1].map((i) => new Date(base.getFullYear(), base.getMonth() + shift + i, 1)) : []
  const cursor = focus || stay.from || today
  const move = (e: React.KeyboardEvent, k: string) => {
    const n = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[e.key]
    if (!n) return
    e.preventDefault()
    const to = add(k, n); if (to < today || to > last) return
    setFocus(to); if (picking) setHover(to)
    const a = day(to), off = (a.getFullYear() - base!.getFullYear()) * 12 + a.getMonth() - base!.getMonth()
    if (off < shift) setShift(off); else if (off > shift + 1) setShift(off - 1)
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-day="${to}"]`)?.focus()))
  }
  return (
    <main id="main">
      <Head title="Pick your nights"><p>Prices change with the season and the weekend. What you see on a date is what that night costs.</p></Head>
      <div className="wrap dates">
        <div>
          <Choice legend="Room" name="droom" value={stay.room} list={roomIds.map((id) => ({ id, name: rooms[id].name }))} onChange={(id) => set({ room: id, guests: Math.min(stay.guests, rooms[id].sleeps), opts: { ...stay.opts, view: rooms[id].views.includes(stay.opts.view) ? stay.opts.view : rooms[id].views[0] } })} />
          <div className="cal-top"><p role="status">{picking ? `Arriving ${nice(stay.from)}. Now choose the day you leave.` : stay.to ? `${nice(stay.from)} to ${nice(stay.to)}` : 'Choose the day you arrive.'}</p>
            <div><button type="button" disabled={!shift} onClick={() => setShift(shift - 1)}>Earlier</button><button type="button" disabled={shift >= 8} onClick={() => setShift(shift + 1)}>Later</button></div></div>
          <div className="cals" onPointerLeave={() => setHover('')}>
            {!mounted && <div className="cal-wait" />}
            {monthsShown.map((m) => { const len = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); const all = Array.from({ length: len }, (_, i) => key(new Date(m.getFullYear(), m.getMonth(), i + 1))).filter((k) => add(k, 7 - (day(k).getDay() || 7)) >= today); // whole weeks that are over are left out
              const first = all.length ? (day(all[0]).getDay() + 6) % 7 : 0; return (
              <section key={+m} aria-label={m.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}><h2>{m.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2><p className="cal-season">{[...new Set(all.map((k) => season(k).name))].join(', then ')}</p>
                <div className="cal"><span className="cal-h" aria-hidden="true">M</span><span className="cal-h" aria-hidden="true">T</span><span className="cal-h" aria-hidden="true">W</span><span className="cal-h" aria-hidden="true">T</span><span className="cal-h" aria-hidden="true">F</span><span className="cal-h" aria-hidden="true">S</span><span className="cal-h" aria-hidden="true">S</span>
                  {all.map((k, i) => {
                    const past = k < today || k > last, gone = !past && soldOut(stay.room, k), asEnd = Boolean(picking) && k > stay.from, off = past || (gone && !asEnd), cost = rate(stay, k)
                    return <button key={k} type="button" data-day={k} style={i === 0 ? { gridColumnStart: first + 1 } : undefined} disabled={past} aria-disabled={off || undefined} tabIndex={k === cursor || (!all.includes(cursor) && k === all.find((x) => x >= today)) ? 0 : -1}
                      aria-pressed={k === stay.from || k === stay.to} data-in={(stay.from && end && k > stay.from && k < end) || undefined} data-gone={gone || undefined} data-weekend={weekend(k) || undefined}
                      onClick={() => !off && pick(k)} onPointerEnter={(e) => e.pointerType === 'mouse' && picking && setHover(k)} onKeyDown={(e) => move(e, k)}>
                      <b>{day(k).getDate()}</b><span className="sr-only">{nice(k, { month: 'long', weekday: 'long' })}, {gone ? '' : rupees(cost)}</span><span aria-hidden={!gone || undefined}>{past ? '' : gone ? 'taken' : (cost / 1000).toFixed(1) + 'k'}</span></button>
                  })}</div></section>) })}
          </div>
          <p className="fine mt-3">Prices in thousands of rupees a night.<span className="keys-hint"> Use the arrow keys to move between days.</span></p>
        </div>
        <aside className="bill" aria-label="Your price">
          <label htmlFor="guests" className="font-bold">Guests</label><select id="guests" value={stay.guests} onChange={(e) => set({ guests: Number(e.target.value) })}>{guests.map((n) => <option key={n} value={n}>{n === 1 ? '1 guest' : `${n} guests`}</option>)}</select>
          {!p.ns.length ? <p className="mt-5">{picking ? 'One more tap: the day you leave.' : 'Your nights and the total show up here.'}</p> : bad ? (
            <div className="bill-bad" role="alert"><p><b>{bad}</b></p>{other ? <><p className="mt-1">The next dates that work are {nice(other.from)} to {nice(other.to)}.</p><button type="button" className="btn btn-main mt-3" onClick={() => set({ from: other.from, to: other.to })}>Take those</button></> : <p className="mt-1">Try another room or month.</p>}<button type="button" className="text-link mt-3 block" onClick={() => set({ from: '', to: '' })}>Clear dates</button></div>
          ) : (
            <><Bill /><Link to="/days/" className="btn btn-main mt-5 w-full">Fill the days</Link><button type="button" className="text-link mt-3" onClick={() => set({ from: '', to: '' })}>Clear dates</button></>
          )}
        </aside>
      </div>
      <StayBar next="/stay/" label="See your stay" />
    </main>
  )
}
export function Bill() {
  const { stay, plan } = useStore(), p = price(stay), extra = planCost(plan, stay.guests)
  return (
    <dl className="lines">{p.ns.map((k) => <div key={k}><dt>{nice(k)}{weekend(k) && <span>, weekend</span>}</dt><dd>{rupees(rate(stay, k))}</dd></div>)}
      {p.food > 0 && <div><dt>{meals[stay.opts.meals].name}, {stay.guests} x {p.ns.length}</dt><dd>{rupees(p.food)}</dd></div>}
      {extra > 0 && <div><dt>Things to do, {stay.guests === 1 ? '1 guest' : `${stay.guests} guests`}</dt><dd>{rupees(extra)}</dd></div>}
      <div><dt>GST, 12%</dt><dd>{rupees(p.tax)}</dd></div><div className="lines-total"><dt>{p.ns.length === 1 ? '1 night' : `${p.ns.length} nights`}</dt><dd>{rupees(p.total + extra)}</dd></div></dl>
  )
}
