import { useRef, useState } from 'react'
import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { canPut, clear, inText, nice, nightsOf, planCost, put, slotIds, slots, thing, things } from '../data'
import type { Slot, Thing } from '../data'
import { useStore } from '../store'
import { Head, Icon, StayBar } from '../ui'

type Drag = { t: Thing; id: number; x: number; y: number; ox: number; oy: number; w: number; live: boolean; from?: string }
export function Days() {
  const { stay, plan, setPlan, say, ready } = useStore()
  const [held, setHeld] = useState<Thing | null>(null) // chosen by tap or keyboard
  const [msg, setMsg] = useState('')
  const [over, setOver] = useState('')
  const [flying, setFlying] = useState<Thing | null>(null)
  const drag = useRef<Drag | null>(null), ghost = useRef<HTMLDivElement>(null), skip = useRef(false)
  const nights = nightsOf(stay), days = nights.length ? [...nights, stay.to] : []
  // You arrive after lunch and leave after breakfast.
  const shut = (d: string, s: Slot) => (d === stay.from && s === 'am') || (d === stay.to && s !== 'am')
  const why = (t: Thing, d: string, s: Slot) => (shut(d, s) ? (d === stay.from ? 'You arrive after lunch that day.' : 'You leave after the morning that day.') : t.takes === 2 && d === stay.to ? `${t.name} needs the whole day, and you leave that morning.` : canPut(t, d, s, plan))
  const drop = (t: Thing, d: string, s: Slot, from?: string) => {
    const base = from ? clear(from.split('|')[0], from.split('|')[1] as Slot, plan) : plan
    const no = shut(d, s) || (t.takes === 2 && d === stay.to) ? why(t, d, s) : canPut(t, d, s, base)
    if (no) { setMsg(no); return }
    setPlan(put(t, d, s, base)); setHeld(null); setMsg(''); say(`${t.name}, ${nice(d)}, ${slots[s].toLowerCase()}.`)
  }
  const down = (t: Thing, from?: string) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button) return
    const b = e.currentTarget.getBoundingClientRect()
    skip.current = false
    drag.current = { t, id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX - b.left, oy: e.clientY - b.top, w: b.width, live: false, from }
  }
  const under = (x: number, y: number) => (document.elementsFromPoint(x, y).find((n) => (n as HTMLElement).dataset.slot) as HTMLElement | undefined)?.dataset.slot ?? ''
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (!d.live) {
      const dx = e.clientX - d.x, dy = e.clientY - d.y
      if (Math.hypot(dx, dy) < 6) return
      d.live = true; skip.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      setFlying(d.t); setHeld(null); setMsg('')
    }
    const g = ghost.current
    if (g) { g.style.width = `${d.w}px`; g.style.transform = `translate3d(${e.clientX - d.ox}px, ${e.clientY - d.oy}px, 0) rotate(-2deg)` }
    const o = under(e.clientX, e.clientY); if (o !== over) setOver(o)
    // Near the edge of the screen the page follows.
    if (e.clientY < 90) scrollBy(0, -14); else if (e.clientY > innerHeight - 130) scrollBy(0, 14)
  }
  const up = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null; setFlying(null); setOver('')
    if (!d.live || e.type === 'pointercancel') return
    const o = under(e.clientX, e.clientY)
    if (o) { const [k, s] = o.split('|'); drop(d.t, k, s as Slot, d.from) }
  }
  const hands = { onPointerMove: move, onPointerUp: up, onPointerCancel: up }
  const active = held ?? flying, cost = planCost(plan, stay.guests), count = Object.values(plan).filter((v) => v[0] !== '+').length
  return (
    <main id="main" onKeyDown={(e) => { if (e.key === 'Escape') { setHeld(null); setMsg('') } }}>
      <Head title="Fill the days, or don't"><p>Drag something into a day. Or tap it, then tap where it goes.</p></Head>
      {ready && !days.length ? <div className="wrap pb-24"><div className="panel"><h2>We need your dates first</h2><p className="mt-2 max-w-[50ch]">Some things only happen in some months, so the planner follows your stay.</p><Link to="/dates/" className="btn btn-main mt-5">Pick dates</Link></div>
        <h2 className="mt-14">What there is to do</h2><ul className="tray mt-5">{things.map((t) => <li key={t.id}><div className="thing"><Icon id={t.icon} /><b>{t.name}</b><span>{t.hours}, {t.price ? rupees(t.price) : 'free'}</span><small>{t.when ? `${t.when}. ` : ''}{t.note}</small></div></li>)}</ul></div>
        : <div className="wrap planner">
          <div><h2 className="sr-only">Things to do</h2><ul className="tray">{things.map((t) => { const used = Object.values(plan).includes(t.id) && t.id !== 'nap', out = days.length > 0 && Boolean(t.months) && days.every((d) => !t.months!.includes(Number(d.slice(5, 7)))); return (
            <li key={t.id}><button type="button" className="thing" aria-pressed={held?.id === t.id} data-used={used || undefined} data-out={out || undefined} onPointerDown={down(t)} {...hands} onClick={() => { if (skip.current) { skip.current = false; return } setHeld(held?.id === t.id ? null : t); setMsg(out && held?.id !== t.id ? `${t.name} is out of season. It runs ${t.when}.` : '') }}>
              <Icon id={t.icon} /><b>{t.name}</b><span>{used ? 'In your stay' : out ? `Only ${t.when}` : `${t.hours}, ${t.price ? rupees(t.price) : 'free'}`}</span><small>{t.note}</small></button></li>) })}</ul></div>
          <div>
            <div className="plan-say"><p className="plan-msg" role="status" data-bad={msg ? true : undefined}>{msg || (held ? `Where should "${held.name}" go?` : count ? `${count} ${count === 1 ? 'thing' : 'things'} planned${cost ? `, ${rupees(cost)} for ${stay.guests}` : ', all free'}` : 'Nothing planned yet. That is allowed too.')}</p></div>
            <ol className="plan">{days.map((d) => <li key={d}><h3>{nice(d, { weekday: 'long' })}<span>{nice(d, { day: 'numeric', month: 'short' })}</span></h3><div>{slotIds.map((s) => {
              const k = `${d}|${s}`, v = plan[k], t = v ? thing(v.replace('+', '')) : undefined, off = shut(d, s), no = active ? why(active, d, s) : ''
              if (off) return <div key={s} className="slot slot-off"><small>{slots[s]}</small><span>{d === stay.from ? 'Arriving' : 'Gone home'}</span></div>
              return <div key={s} className="slot" data-slot={k} data-over={over === k || undefined} data-ok={(active && !no) || undefined} data-no={(active && no) || undefined}>
                <small>{slots[s]}</small>
                {t && !held ? <div className="slot-has" onPointerDown={v[0] === '+' ? undefined : down(t, k)} {...hands} data-tail={v[0] === '+' || undefined}><Icon id={t.icon} /><b>{t.name}</b>{v[0] !== '+' && <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => { setPlan(clear(d, s, plan)); setMsg('') }} aria-label={`Remove ${t.name}`}><svg viewBox="0 0 12 12" width="13" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" /></svg></button>}</div>
                  : held ? <button type="button" className="slot-put" onClick={() => drop(held, d, s)}><span>{no ? 'Not here' : t ? `Swap out ${inText(t)}` : 'Put it here'}<span className="sr-only">, {nice(d)}, {slots[s].toLowerCase()}</span></span></button> : <span className="slot-free">Free</span>}
              </div> })}</div></li>)}</ol>
            {count > 0 && <button type="button" className="text-link mt-4" onClick={() => { setPlan({}); setMsg('') }}>Empty the plan</button>}
          </div></div>}
      <div className="ghost" ref={ghost} hidden={!flying} aria-hidden="true">{flying && <div className="thing"><Icon id={flying.icon} /><b>{flying.name}</b><span>{flying.hours}</span></div>}</div>
      <StayBar next="/stay/" label="See your stay" />
    </main>
  )
}
