import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, wait } from '@shared/hooks'
import { Link } from '@shared/router'
import { beds, corners, heats, inText, meals, nice, planCost, price, rooms, slotIds, slots, thing, trouble, views } from '../data'
import { RoomArt } from '../RoomArt'
import { useStore } from '../store'
import { Head } from '../ui'
import { Bill } from './Dates'

export function StayPage() {
  const { stay, plan, set, setPlan, sent, setSent, ready } = useStore()
  const [demo] = useDemoState('hotel')
  const [v, setV] = useState({ name: '', phone: '', note: '' })
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false)
  const tried = useRef(false)
  const o = stay.opts, p = price(stay), bad = trouble(stay), extra = planCost(plan, stay.guests), days = p.ns.length ? [...p.ns, stay.to] : []
  async function send(e?: FormEvent) {
    e?.preventDefault()
    const x: Record<string, string> = {}
    if (v.name.trim().length < 2) x.name = 'Enter your name.'
    if (!/^(\+?91)?[6-9]\d{9}$/.test(v.phone.replace(/[\s-]/g, ''))) x.phone = 'Enter a 10 digit Indian mobile number.'
    setErrs(x); setFailed(false)
    if (Object.keys(x).length) { document.getElementById(x.name ? 's-name' : 's-phone')?.focus(); return }
    setBusy(true); await wait(800); setBusy(false)
    if (demo === 'sendfail' && !tried.current) { tried.current = true; setFailed(true); return }
    setSent({ ref: `KT-${stay.from.slice(5).replace('-', '')}-${v.name.trim().slice(0, 2).toUpperCase()}`, name: v.name.trim().split(' ')[0], total: p.total + extra })
    scrollTo({ top: 0, behavior: 'instant' }); requestAnimationFrame(() => requestAnimationFrame(() => { const h = document.querySelector<HTMLElement>('main h1'); h?.setAttribute('tabindex', '-1'); h?.focus() }))
  }
  if (ready && !p.ns.length) return <main id="main"><Head title="No stay yet"><p>Start with a room or with dates. Either works.</p></Head><div className="wrap flex flex-wrap gap-3 pb-24"><Link to="/dates/" className="btn btn-main">Pick dates</Link><Link to="/rooms/" className="btn btn-line">Compare the rooms</Link></div></main>
  const summary = (
    <div className="sum-room"><RoomArt room={stay.room} opts={o} /><h2 className="mt-5">{rooms[stay.room].name}</h2><p>{views[o.view].name}. {beds[o.bed].name}. {heats[o.heat].name}. {corners[o.corner].name}. {meals[o.meals].name}.</p><Link to="/room/" className="text-link">Change the room</Link>
      <h2 className="mt-9">{p.ns.length ? `${nice(stay.from)} to ${nice(stay.to)}` : ''}</h2><Link to="/dates/" className="text-link">Change dates</Link>
      <ol className="sum-days">{days.map((d) => { const has = slotIds.filter((s) => plan[`${d}|${s}`] && plan[`${d}|${s}`][0] !== '+'); return <li key={d}><b>{nice(d)}</b><span>{has.length ? has.map((s) => `${slots[s]}: ${inText(thing(plan[`${d}|${s}`])!)}`).join('. ') : d === stay.from ? 'Arrive, walk up, sit down' : d === stay.to ? 'Breakfast, then the walk down' : 'Nothing at all'}</span></li> })}</ol><Link to="/days/" className="text-link">Change the days</Link></div>
  )
  if (ready && sent) return (
    <main id="main"><Head title={`Saved, ${sent.name}`}><p>Your demo request {sent.ref} for {rupees(sent.total)} is saved in this browser. Nothing was sent, and no room is held.</p></Head>
      <div className="wrap stay-in">{summary}<div><div className="panel"><h2>What would happen next</h2><ul className="ticks"><li>We call you within a day to confirm the room.</li><li>You pay 25% to hold it, and the rest when you leave.</li><li>Free changes up to 7 days before you arrive.</li></ul><Link to="/here/" className="btn btn-main mt-5">How to get here</Link><button type="button" className="text-link mt-4 block" onClick={() => { setSent(null); setPlan({}); set({ from: '', to: '' }) }}>Cancel and start again</button></div></div></div></main>
  )
  return (
    <main id="main">
      <Head title="Your stay"><p>Read it once, then ask for it.</p></Head>
      <div className="wrap stay-in">{summary}
        <div className="panel">
          {bad ? <div role="alert"><h2>These dates need a fix</h2><p className="mt-2">{bad}</p><Link to="/dates/" className="btn btn-main mt-4">Go to dates</Link></div> : <>
            <Bill />
            <form noValidate onSubmit={send} className="mt-6"><h2>Ask for this stay</h2><p className="mt-1">This is a demo. Nothing you enter is sent.</p>
              <div className="field"><label htmlFor="s-name">Name</label><input id="s-name" autoComplete="name" value={v.name} aria-invalid={!!errs.name} aria-describedby={errs.name ? 'se-name' : undefined} onChange={(e) => setV({ ...v, name: e.target.value })} />{errs.name && <p className="err" id="se-name">{errs.name}</p>}</div>
              <div className="field"><label htmlFor="s-phone">Mobile number</label><input id="s-phone" autoComplete="tel" inputMode="tel" value={v.phone} aria-invalid={!!errs.phone} aria-describedby={errs.phone ? 'se-phone' : undefined} onChange={(e) => setV({ ...v, phone: e.target.value })} />{errs.phone && <p className="err" id="se-phone">{errs.phone}</p>}</div>
              <div className="field"><label htmlFor="s-note">Anything we should know? (optional)</label><textarea id="s-note" rows={3} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /></div>
              {failed ? <div className="fail" role="alert"><p>The request did not go through. Your stay and what you typed are still here.</p><button type="button" className="btn btn-main mt-3" onClick={() => void send()}>Try again</button></div> : <button className="btn btn-main mt-5 w-full" disabled={busy}>{busy ? 'Saving the demo request...' : 'Send demo request'}</button>}
            </form></>}
        </div></div>
    </main>
  )
}
