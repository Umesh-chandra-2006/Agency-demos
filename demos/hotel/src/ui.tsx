import type { ReactNode } from 'react'
import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { nice, planCost, price, rooms, trouble } from './data'
import { useStore } from './store'

export const Head = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="page-head"><div className="wrap"><h1>{title}</h1>{children}</div>
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C200 10 380 60 620 34S1080 4 1440 38V90H0Z" fill="#B4BDC2" /><path d="M0 58C240 34 460 84 760 52S1200 40 1440 64V90H0Z" fill="#8E9BA0" /><path d="M0 74C300 56 600 96 900 70S1300 66 1440 80V90H0Z" fill="#F4F4F7" /></svg></div>
)
/** Where the booking stands, on every booking page. */
export function StayBar({ next, label }: { next: string; label: string }) {
  const { stay, plan } = useStore(), p = price(stay), extra = planCost(plan, stay.guests), bad = trouble(stay)
  return (
    <div className="stay-bar"><div className="wrap">
      <p><b>{rooms[stay.room].name}</b><span>{p.ns.length ? `${nice(stay.from, { day: 'numeric', month: 'short' })} to ${nice(stay.to, { day: 'numeric', month: 'short' })}, ${stay.guests} ${stay.guests === 1 ? 'guest' : 'guests'}` : 'No dates yet'}</span></p>
      <p className="stay-bar-total" aria-live="polite">{p.ns.length && !bad ? <><b>{rupees(p.total + extra)}</b><span>{extra ? 'all in' : 'with taxes'}</span></> : <span>{bad ? 'Dates need a fix' : `from ${rupees(rooms[stay.room].base)} a night`}</span>}</p>
      <Link to={next} className="btn btn-main">{label}</Link>
    </div></div>
  )
}
export function Choice<T extends string>({ legend, name, value, list, onChange }: { legend: string; name: string; value: T; list: { id: T; name: string; note?: string; add?: string }[]; onChange: (v: T) => void }) {
  return <fieldset className="choice"><legend>{legend}</legend>{list.map((x) => <label key={x.id}><input type="radio" name={name} checked={value === x.id} onChange={() => onChange(x.id)} /><span><b>{x.name}</b>{x.note && <span>{x.note}</span>}</span>{x.add && <em>{x.add}</em>}</label>)}</fieldset>
}
const icons: Record<string, ReactNode> = {
  apple: <><path d="M16 11C11 7 4 11 6 19 8 27 13 28 16 26 19 28 24 27 26 19 28 11 21 7 16 11Z" fill="#C8313F" /><path d="M16 11C16 7 18 5 21 4" stroke="#6D4630" strokeWidth="2" fill="none" /></>,
  pot: <><path d="M5 14H27L25 27H7Z" fill="#56626E" /><path d="M3 11H29V15H3Z" fill="#34404C" /><path d="M12 8c-2-3 2-4 0-7M19 8c-2-3 2-4 0-7" stroke="#717D89" strokeWidth="2" fill="none" /></>,
  boot: <><path d="M9 4H19V16L28 21V26H9Z" fill="#8A5B3E" /><path d="M8 26H29V29H8Z" fill="#34404C" /><path d="M13 9h6M13 13h6" stroke="#F0D58A" strokeWidth="2" /></>,
  bird: <><path d="M4 18C8 8 20 6 25 12L30 13 25 16C24 24 14 27 8 23L2 25Z" fill="#2F5A4A" /><circle cx="22" cy="12.500" r="1.300" fill="#fff" /><path d="M10 18c4-3 9-2 11 1-3 3-8 3-11-1Z" fill="#F0D58A" /></>,
  flower: <><g fill="#A81F39">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="16" cy="9" rx="5" ry="7" transform={`rotate(${a} 16 16)`} />)}</g><circle cx="16" cy="16" r="4" fill="#F0D58A" /></>,
  wool: <><circle cx="15" cy="17" r="11" fill="#D9A93F" /><path d="M5 14C12 10 20 12 25 18M7 22C12 16 20 16 24 23M10 8C12 14 12 22 9 26M18 7C20 14 20 22 17 28" stroke="#8A6A2A" strokeWidth="1.600" fill="none" /></>,
  hammock: <><path d="M4 4V28M28 4V28" stroke="#6D4630" strokeWidth="3" /><path d="M4 10C8 26 24 26 28 10 22 18 10 18 4 10Z" fill="#46304F" /></>,
  star: <><path d="M16 2 20 12 30 13 22 19 25 29 16 23 7 29 10 19 2 13 12 12Z" fill="#D9A93F" /></>,
  drum: <><path d="M5 11H27V23C27 27 5 27 5 23Z" fill="#A81F39" /><ellipse cx="16" cy="11" rx="11" ry="4" fill="#F4E9D2" /><path d="M6 14l6 11M12 15l6 11M18 15l6 9" stroke="#F0D58A" strokeWidth="1.500" /></>,
}
export const Icon = ({ id }: { id: string }) => <svg viewBox="0 0 32 32" className="icon" aria-hidden="true">{icons[id]}</svg>
