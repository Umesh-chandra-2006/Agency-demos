import type { ReactNode } from 'react'
import { heatNames } from './data'
import type { Dish } from './data'

/** The marks printed on food packs in India: green circle for veg, brown triangle for non-veg. */
export const VegMark = ({ veg }: { veg: boolean }) => (
  <svg viewBox="0 0 20 20" className="vegmark" role="img" aria-label={veg ? 'Veg' : 'Non-veg'}>
    <rect x="1" y="1" width="18" height="18" fill="#fff" stroke={veg ? '#0E5A34' : '#8C0F17'} strokeWidth="2" />
    {veg ? <circle cx="10" cy="10" r="4.5" fill="#0E5A34" /> : <path d="M10 5l5.4 9.5H4.6Z" fill="#8C0F17" />}
  </svg>
)
const Chilli = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 20 20" width="17" height="17"><path d="M5 4C2.500 3 1.500 4.500 2 5.800 7 6.500 9.500 10 10.500 17c.2 1.400 1.600 1.400 1.800 0C13.500 9 10.500 4.500 5 4Z" transform="translate(2 0)" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.3" /></svg>
)
export const Heat = ({ n }: { n: number }) => (
  <span className="heat" role="img" aria-label={`Heat: ${heatNames[n]}`}>{n === 0 ? null : [1, 2, 3, 4].map((i) => <Chilli key={i} on={i <= n} />)}</span>
)

export const HeatSlider = ({ id, label, value, onChange, max = 4 }: { id: string; label: string; value: number; onChange: (n: number) => void; max?: number }) => (
  <div className="heat-slider">
    <label htmlFor={id}>{label} <b>{heatNames[value]}</b></label>
    <input id={id} type="range" min={0} max={max} step={1} value={value} aria-valuetext={heatNames[value]} onChange={(e) => onChange(Number(e.target.value))} style={{ '--fill': `${(value / max) * 100}%` } as React.CSSProperties} />
  </div>
)

export const Stepper = ({ value, onChange, name, min = 0 }: { value: number; onChange: (n: number) => void; name: string; min?: number }) => (
  <div className="stepper" role="group" aria-label={`${name}, quantity`}>
    <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={value === 1 && min === 0 ? `Remove ${name}` : `One less ${name}`}><svg viewBox="0 0 20 20" width="18"><path d="M4 10h12" stroke="currentColor" strokeWidth="2.6" /></svg></button>
    <output>{value}</output>
    <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 20} aria-label={`One more ${name}`}><svg viewBox="0 0 20 20" width="18"><path d="M4 10h12M10 4v12" stroke="currentColor" strokeWidth="2.6" /></svg></button>
  </div>
)

export const Head = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="page-head"><div className="wrap"><h1 className="sign">{title}</h1>{children}</div></div>
)
export const allergenText = (d: Dish) => (d.has.length ? 'Contains ' + d.has.join(', ') : 'None of the seven allergens we mark')
