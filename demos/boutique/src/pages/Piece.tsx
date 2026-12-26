import { useEffect, useState } from 'react'
import { rupees, useStored } from '@shared/hooks'
import { Link, useQuery } from '@shared/router'
import { colours, fabrics, kinds, pieces, priceOf, prints, sized, sizes } from '../data'
import type { ColourId, FabricId, Piece } from '../data'
import { Swatch } from '../Garment'
import { useStore } from '../store'
import { Card, ColourPick, Pic, WishButton } from '../ui'

export function PiecePage({ p }: { p: Piece }) {
  const q = useQuery()
  const { size: mine, add, soldOut, bag } = useStore()
  const [colour, setColour] = useState<ColourId>(p.colours[0])
  const [fabric, setFabric] = useState<FabricId | undefined>(p.fabrics[0])
  const [size, setSize] = useState('')
  const [need, setNeed] = useState(false)
  const [added, setAdded] = useState(false)
  const [asked, setAsked] = useStored<string[]>('boutique:asked', [])
  useEffect(() => { const c = q.get('colour') as ColourId, f = q.get('fabric') as FabricId; if (p.colours.includes(c)) setColour(c); if (p.fabrics.includes(f)) setFabric(f) }, [q, p])
  useEffect(() => { if (mine && sized(p)) setSize(mine) }, [mine, p])
  useEffect(() => setAdded(false), [colour, fabric, size])
  const out = sized(p) && size !== '' && soldOut(p, size), key = p.id + size
  const pairs = pieces.filter((x) => x.kind !== p.kind && (p.kind === 'jewellery' ? x.colours[0] !== 'gold' : x.kind === 'jewellery' || ({ lehenga: ['blouse', 'dupatta'], sharara: ['kurta', 'blouse'], sari: ['blouse'], blouse: ['lehenga', 'sari'], kurta: ['sharara', 'dupatta'], dupatta: ['lehenga', 'kurta'] } as Record<string, string[]>)[p.kind]?.includes(x.kind)))
  const go = () => {
    if (sized(p) && !size) { setNeed(true); document.querySelector<HTMLElement>('.sizes input')?.focus(); return }
    add([{ id: p.id, colour, fabric, size: sized(p) ? size : undefined }]); setAdded(true)
  }
  return (
    <main id="main" className="piece">
      <div className="wrap piece-in">
        <div className="stage"><Pic p={p} colour={colour} fabric={fabric} /></div>
        <div className="piece-text">
          <p><Link to={`/shop/?kind=${p.kind}`} className="text-link">{kinds[p.kind]}</Link></p>
          <h1>{p.name}</h1>
          <p className="mt-3 text-xl">{p.line}</p>
          <p className="price" aria-live="polite">{rupees(priceOf(p, fabric))}</p>
          <fieldset className="mt-6"><legend>Colour: <span className="font-normal">{colours[colour].name}</span></legend><ColourPick list={p.colours} value={colour} onChange={setColour} name="colour" /></fieldset>
          {fabric && <fieldset className="swatches mt-6"><legend>Fabric: <span className="font-normal">{fabrics[fabric].feel}</span></legend>{p.fabrics.map((k) => <label key={k}><input type="radio" name="fabric" checked={fabric === k} onChange={() => setFabric(k)} /><Swatch look={{ print: p.print, colour, fabric: k }} /><span>{fabrics[k].name}<br /><span className="tabular-nums">{rupees(priceOf(p, k))}</span></span></label>)}</fieldset>}
          {sized(p) && (
            <fieldset className="sizes mt-6"><legend>Size</legend>
              {sizes.map((s) => { const gone = soldOut(p, s.id); return <label key={s.id} data-gone={gone || undefined}><input type="radio" name="size" checked={size === s.id} onChange={() => { setSize(s.id); setNeed(false) }} aria-label={gone ? `${s.id}, sold out` : s.id} /><span>{s.id}</span></label> })}
              <Link to="/size/" className="text-link size-link">{mine ? `Your size is ${mine}. Change` : 'Not sure? Find your size'}</Link>
            </fieldset>
          )}
          {need && <p className="err" role="alert">Choose a size first.</p>}
          {out ? (
            <div className="note"><p><b>{size} is sold out</b> in {p.name}. Colour and fabric do not change that.</p>
              {asked.includes(key) ? <p className="mt-2">Noted on this device. In a real shop we would message you.</p> : <button type="button" className="btn btn-line mt-3" onClick={() => setAsked([...asked, key])}>Tell me when {size} is back</button>}</div>
          ) : (
            <div className="mt-6 flex flex-wrap items-center gap-3"><button type="button" className="btn btn-main btn-big" onClick={go}>{added ? 'Add one more' : 'Add to bag'}</button><WishButton p={p} />{added && <Link to="/bag/" className="text-link">In your bag ({bag.reduce((s, l) => s + l.qty, 0)}). Go to bag</Link>}</div>
          )}
          <dl className="care">
            {p.kind !== 'jewellery' && <div><dt>Print</dt><dd>{prints[p.print]}</dd></div>}
            <div><dt>What you get</dt><dd>{p.makes}</dd></div>
            <div><dt>Care</dt><dd aria-live="polite">{fabric ? fabrics[fabric].care : 'Keep dry and away from perfume. Wipe with a soft cloth.'}</dd></div>
            <div><dt>Delivery</dt><dd>5 to 7 days across India in this demo. Free above ₹5,000.</dd></div>
          </dl>
        </div>
      </div>
      <section className="wrap py-16"><h2>Wear it with</h2><ul className="cards mt-6">{pairs.slice(0, 4).map((x) => <Card key={x.id} p={x} />)}</ul></section>
    </main>
  )
}
