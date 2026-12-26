import type { ReactNode } from 'react'
import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { colours, fabrics, priceOf, prints } from './data'
import type { ColourId, FabricId, Piece } from './data'
import { Garment } from './Garment'
import { useStore } from './store'

export const Heart = ({ on }: { on: boolean }) => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.300 4 11 5 12 6.600 13 5 14.700 4 16.500 4 19 4 21 6 21 8.700 21 12 19 15.500 12 20.500Z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
export const Cross = () => <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" /></svg>
export const describe = (p: Piece, colour: ColourId, fabric?: FabricId) => `${p.name}, ${colours[colour].name.toLowerCase()}${fabric ? ', ' + fabrics[fabric].name.toLowerCase() : ''}${p.kind === 'jewellery' || p.print === 'plain' ? '' : ', ' + prints[p.print].toLowerCase()}`
export const Pic = ({ p, colour, fabric }: { p: Piece; colour?: ColourId; fabric?: FabricId }) => {
  const c = colour ?? p.colours[0], f = fabric ?? p.fabrics[0]
  return <Garment kind={p.kind} shape={p.shape} look={{ print: p.print, colour: c, fabric: f }} label={describe(p, c, f)} />
}
export function WishButton({ p }: { p: Piece }) {
  const { wish, toggleWish } = useStore(), on = wish.includes(p.id)
  return <button type="button" className="wish" aria-pressed={on} aria-label={`Save ${p.name} to wishlist`} onClick={() => toggleWish(p.id)}><Heart on={on} /></button>
}
export const Card = ({ p, colour, fabric }: { p: Piece; colour?: ColourId; fabric?: FabricId }) => {
  const q = new URLSearchParams({ ...(colour && colour !== p.colours[0] ? { colour } : {}), ...(fabric && fabric !== p.fabrics[0] ? { fabric } : {}) }).toString()
  return (
    <li className="card">
      <Link to={`/piece/${p.id}/${q ? '?' + q : ''}`} className="card-link"><span className="card-pic"><Pic p={p} colour={colour} fabric={fabric} /></span><span className="card-name">{p.name}</span></Link>
      <span className="card-price">{p.fabrics.length > 1 && !fabric ? 'from ' : ''}{rupees(fabric ? priceOf(p, fabric) : Math.min(...(p.fabrics.length ? p.fabrics.map((f) => priceOf(p, f)) : [p.base])))}</span>
      <WishButton p={p} />
    </li>
  )
}
export const Head = ({ title, children }: { title: string; children?: ReactNode }) => <div className="page-head"><div className="wrap"><h1>{title}</h1>{children}</div></div>
export function ColourPick({ list, value, onChange, name }: { list: ColourId[]; value: ColourId; onChange: (c: ColourId) => void; name: string }) {
  return <div className="dots">{list.map((c) => <label key={c} title={colours[c].name}><input type="radio" name={name} checked={value === c} onChange={() => onChange(c)} aria-label={colours[c].name} /><span style={{ background: colours[c].hex }} /></label>)}</div>
}
