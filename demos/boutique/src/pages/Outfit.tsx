import { useEffect, useId, useState } from 'react'
import { rupees } from '@shared/hooks'
import { Link, useQuery } from '@shared/router'
import { byId, colours, pieces, priceOf, sized } from '../data'
import type { ColourId, Piece } from '../data'
import { Blouse, Dupatta, Form, Jewel, Kurta, Lehenga, Sari, Sharara } from '../Garment'
import { useStore } from '../store'
import type { Outfit } from '../store'
import { ColourPick, Head, Pic } from '../ui'

const groups = {
  top: pieces.filter((p) => p.kind === 'blouse' || p.kind === 'kurta'),
  bottom: pieces.filter((p) => ['lehenga', 'sharara', 'sari'].includes(p.kind)),
  drape: pieces.filter((p) => p.kind === 'dupatta'),
  jewel: pieces.filter((p) => p.kind === 'jewellery'),
}
type Slot = keyof typeof groups
const slotNames: Record<Slot, string> = { top: 'Top', bottom: 'Skirt, sharara or sari', drape: 'Dupatta', jewel: 'Jewellery' }
export const startOutfit: Omit<Outfit, 'key' | 'name'> = { top: 'mirchi', bottom: 'raat', drape: 'dhoop', jewel: 'haar', colours: { mirchi: 'rani', raat: 'indigo', dhoop: 'haldi' } }
const colourOf = (o: Pick<Outfit, 'colours'>, p: Piece): ColourId => o.colours[p.id] ?? p.colours[0]
export const outfitPieces = (o: Pick<Outfit, Slot>) => { const b = byId(o.bottom); return [o.top, o.bottom, b?.kind === 'sari' ? '' : o.drape, o.jewel].map(byId).filter((x): x is Piece => Boolean(x)) }
export const outfitTotal = (o: Pick<Outfit, Slot>) => outfitPieces(o).reduce((s, p) => s + priceOf(p, p.fabrics[0]), 0)

/** All chosen pieces drawn on one dress form. */
export function Dressed({ o }: { o: Pick<Outfit, Slot | 'colours'> }) {
  const id = 'o' + useId().replace(/\W/g, '')
  const look = (p: Piece) => ({ print: p.print, colour: colourOf(o, p), fabric: p.fabrics[0] })
  const top = byId(o.top), bottom = byId(o.bottom), drape = byId(o.drape), jewel = byId(o.jewel), sari = bottom?.kind === 'sari'
  return (
    <svg viewBox="30 24 340 616" className="dressed" role="img" aria-label={`Dress form wearing ${outfitPieces(o).map((p) => `${p.name} in ${colours[colourOf(o, p)].name.toLowerCase()}`).join(', ') || 'nothing yet'}`}>
      <Form />
      {top?.kind === 'blouse' && <Blouse look={look(top)} uid={id + 't'} />}
      {bottom?.kind === 'lehenga' && <Lehenga look={look(bottom)} uid={id + 'b'} />}{bottom?.kind === 'sharara' && <Sharara look={look(bottom)} uid={id + 'b'} />}
      {top?.kind === 'kurta' && <Kurta look={look(top)} uid={id + 't'} />}
      {sari && bottom && <Sari look={look(bottom)} uid={id + 's'} />}
      {drape && !sari && <Dupatta look={look(drape)} uid={id + 'd'} />}
      {jewel && <Jewel shape={jewel.shape!} colour={colourOf(o, jewel)} />}
    </svg>
  )
}

export function OutfitPage() {
  const q = useQuery()
  const { outfits, saveOutfit, add, size, soldOut } = useStore()
  const [o, setO] = useState(startOutfit)
  const [slot, setSlot] = useState<Slot>('bottom')
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [key, setKey] = useState('')
  useEffect(() => { const s = outfits.find((x) => x.key === q.get('saved')); if (s && s.key !== key) { setO(s); setName(s.name); setKey(s.key); setMsg(`${s.name} is back on the form.`) } }, [q, outfits, key])
  const sari = byId(o.bottom)?.kind === 'sari'
  const set = (s: Slot, id: string) => { setO({ ...o, [s]: o[s] === id ? '' : id }); setMsg('') }
  const list = outfitPieces(o)
  const save = () => { const k = key || String(Date.now()), n = name.trim() || `Outfit ${outfits.length + 1}`; saveOutfit({ ...o, key: k, name: n }); setKey(k); setName(n); setMsg('Saved to your wishlist.') }
  const bagAll = () => {
    const s = size || 'M', gone = list.filter((p) => sized(p) && soldOut(p, s))
    add(list.filter((p) => !gone.includes(p)).map((p) => ({ id: p.id, colour: colourOf(o, p), fabric: p.fabrics[0], size: sized(p) ? s : undefined })))
    setMsg(gone.length ? `${gone.map((p) => p.name).join(' and ')} ${gone.length > 1 ? 'are' : 'is'} sold out in ${s}. Everything else is in your bag.` : `All ${list.length} pieces are in your bag, size ${s}.`)
  }
  return (
    <main id="main">
      <Head title="Dress the dummy" />
      <div className="wrap outfit pb-20">
        <div className="outfit-form"><Dressed o={o} /></div>
        <div>
          <div className="tabs" role="group" aria-label="What to change">{(Object.keys(groups) as Slot[]).map((s) => <button key={s} type="button" aria-pressed={slot === s} onClick={() => setSlot(s)}>{slotNames[s]}</button>)}</div>
          {slot === 'drape' && sari ? <p className="note">A sari brings its own drape. Choose a skirt or sharara to add a dupatta.</p> : (
            <ul className="picks">{groups[slot].map((p) => (
              <li key={p.id} data-on={o[slot] === p.id || undefined}>
                <button type="button" aria-pressed={o[slot] === p.id} onClick={() => set(slot, p.id)}><Pic p={p} colour={colourOf(o, p)} /><b>{p.name}</b><span className="tabular-nums">{rupees(priceOf(p, p.fabrics[0]))}</span></button>
                {o[slot] === p.id && <ColourPick list={p.colours} value={colourOf(o, p)} onChange={(c) => setO({ ...o, colours: { ...o.colours, [p.id]: c } })} name={'c' + p.id} />}
              </li>
            ))}</ul>
          )}
          <div className="outfit-sum">
            {list.length ? <><ul>{list.map((p) => <li key={p.id}><Link to={`/piece/${p.id}/?colour=${colourOf(o, p)}`} className="text-link">{p.name}</Link><span className="tabular-nums">{rupees(priceOf(p, p.fabrics[0]))}</span></li>)}</ul>
              <p className="outfit-total" aria-live="polite"><span>Total</span><span className="tabular-nums">{rupees(outfitTotal(o))}</span></p></> : <p>The dummy is cold. Pick something above.</p>}
            <div className="save-row"><div><label htmlFor="oname">Name this outfit (optional)</label><input id="oname" className="text" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} /></div><button type="button" className="btn btn-line" disabled={!list.length} onClick={save}>{key ? 'Save changes' : 'Save outfit'}</button></div>
            <button type="button" className="btn btn-main mt-4" disabled={!list.length} onClick={bagAll}>Put it all in the bag</button>
            <p className="fine mt-2">{size ? `We will use your size, ${size}.` : 'We will use size M until you find your size.'}</p>
            <p className="mt-3 font-semibold" role="status">{msg}{msg.startsWith('Saved') && <> <Link to="/wishlist/" className="text-link">Open wishlist</Link></>}{msg.includes('bag') && <> <Link to="/bag/" className="text-link">Open bag</Link></>}</p>
          </div>
        </div>
      </div>
    </main>
  )
}
