import { useState } from 'react'
import { rupees } from '../../../shared/hooks'
import { monthly, plates, startPlan, typeIds } from '../../../demos/gym/src/data'
import type { Type } from '../../../demos/gym/src/data'

/** A flat bar: tap a plate to load it, and the price and the word get heavier. */
export function GymPeek() {
  const [on, setOn] = useState<Type[]>(['strength'])
  const list = plates.filter((p) => typeIds.includes(p.id as Type)), kg = 20 + 2 * list.reduce((s, p) => s + (on.includes(p.id as Type) ? p.kg : 0), 0)
  let x = 0
  const at = list.map((p) => { const w = p.t * 420, r = x; if (on.includes(p.id as Type)) x += w + 2; return { p, w, x: r, on: on.includes(p.id as Type) } })
  return (
    <div className="peek-bar">
      <svg viewBox="0 0 480 180" role="img" aria-label={`Barbell with ${kg} kg on it`}>
        <path d="M0 84h140v12H0zM340 84h140v12H340z" fill="#8B949A" /><path d="M136 86h208v8H136z" fill="#4C5359" />
        {[-1, 1].map((s) => at.map(({ p, w, x, on }) => <rect key={p.id + s} x={s > 0 ? 340 : 140 - w} y="8" width={w} height="164" rx="4" fill={p.hex} style={{ transform: `translateX(${s * (on ? x : 170)}px)`, opacity: on ? 1 : 0 }} />))}
      </svg>
      <p aria-live="polite"><b>{kg} kg</b> {rupees(monthly({ ...startPlan, types: on }))} a month</p>
      <ul>{list.map((p) => <li key={p.id}><button type="button" aria-pressed={on.includes(p.id as Type)} style={{ background: p.hex, color: p.ink }} onClick={() => setOn(on.includes(p.id as Type) ? on.filter((t) => t !== p.id) : [...on, p.id as Type])}><b>{p.kg}</b>{p.name}</button></li>)}</ul>
    </div>
  )
}
