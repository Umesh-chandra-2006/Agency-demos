import { useEffect, useState } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, wait } from '@shared/hooks'
import { useQuery } from '@shared/router'
import { colours, fabrics, kinds, pieces, priceOf } from '../data'
import type { ColourId, FabricId, Kind } from '../data'
import { Swatch } from '../Garment'
import { Card, Head } from '../ui'

const TOP = 22000
const shades = (Object.keys(colours) as ColourId[]).filter((c) => c !== 'gold' && c !== 'silver')
export function Shop() {
  const q = useQuery()
  const [demo] = useDemoState('boutique')
  const [kind, setKind] = useState<Kind | ''>('')
  const [fabric, setFabric] = useState<FabricId | ''>('')
  const [colour, setColour] = useState<ColourId | ''>('')
  const [max, setMax] = useState(TOP)
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(false)
  useEffect(() => { const f = q.get('fabric'), k = q.get('kind'); if (f && f in fabrics) setFabric(f as FabricId); if (k && k in kinds) setKind(k as Kind) }, [q])
  useEffect(() => { if (demo !== 'slow') return setLoading(false); setLoading(true); let on = true; void wait(3000).then(() => on && setLoading(false)); return () => { on = false } }, [demo])
  const low = (p: (typeof pieces)[0]) => (fabric ? priceOf(p, fabric) : p.fabrics.length ? Math.min(...p.fabrics.map((f) => priceOf(p, f))) : p.base)
  const pass = (skip = '') => pieces.filter((p) => (skip === 'kind' || !kind || p.kind === kind) && (skip === 'fabric' || !fabric || p.fabrics.includes(fabric)) && (skip === 'colour' || !colour || p.colours.includes(colour)) && (skip === 'max' || max === TOP || low(p) <= max))
  const list = pass()
  const fixes = list.length ? [] : ([['colour', 'Any colour', () => setColour('')], ['fabric', 'Any fabric', () => setFabric('')], ['max', 'Any price', () => setMax(TOP)], ['kind', 'Every kind of piece', () => setKind('')]] as const).map(([k, l, fn]) => ({ l, fn, n: pass(k).length })).filter((x) => x.n)
  const clear = () => { setKind(''); setFabric(''); setColour(''); setMax(TOP) }
  const on = [fabric, colour, max < TOP].filter(Boolean).length
  return (
    <main id="main">
      <Head title="The whole rail" />
      <div className="wrap pb-20">
        <fieldset className="tabs"><legend className="sr-only">Kind of piece</legend>{([['', 'Everything'], ...Object.entries(kinds)] as [Kind | '', string][]).map(([k, l]) => <label key={k}><input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} /><span>{l}</span></label>)}</fieldset>
        <button type="button" className="btn btn-line more" aria-expanded={more} aria-controls="filters" onClick={() => setMore(!more)}>{more ? 'Hide filters' : on ? `Filters (${on} on)` : 'Fabric, colour and price'}</button>
        <div className="shop-filters" id="filters" data-open={more || undefined}>
          <fieldset className="swatches"><legend>Fabric</legend>{(Object.keys(fabrics) as FabricId[]).map((k) => <label key={k}><input type="checkbox" checked={fabric === k} onChange={() => setFabric(fabric === k ? '' : k)} /><Swatch look={{ print: 'plain', colour: 'rani', fabric: k }} /><span>{fabrics[k].name}</span></label>)}</fieldset>
          <fieldset><legend>Colour</legend><div className="dots">{shades.map((c) => <label key={c} title={colours[c].name}><input type="checkbox" checked={colour === c} onChange={() => setColour(colour === c ? '' : c)} aria-label={colours[c].name} /><span style={{ background: colours[c].hex }} /></label>)}</div></fieldset>
          <div><label htmlFor="max" className="flex justify-between gap-6 font-semibold"><span>Up to</span><span className="tabular-nums">{max === TOP ? 'any price' : rupees(max)}</span></label><input id="max" type="range" className="range" min={1000} max={TOP} step={1000} value={max} aria-valuetext={max === TOP ? 'any price' : rupees(max)} onChange={(e) => setMax(Number(e.target.value))} style={{ '--fill': `${((max - 1000) / (TOP - 1000)) * 100}%` } as React.CSSProperties} /></div>
        </div>
        <p className="mt-6 text-lg" role="status">{loading ? 'Bringing the clothes out...' : list.length === 1 ? '1 piece' : `${list.length} pieces`}</p>
        {loading ? <ul className="cards mt-4" aria-hidden="true">{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <li key={n} className="card card-wait"><span className="card-pic" /><span className="card-name">&nbsp;</span></li>)}</ul>
          : list.length ? <ul className="cards mt-4">{list.map((p) => <Card key={p.id} p={p} colour={colour || undefined} fabric={fabric || undefined} />)}</ul>
          : <div className="empty mt-4"><h2>Nothing on the rail fits that</h2><p className="mt-2">Let go of one thing:</p><div className="mt-4 flex flex-wrap gap-3">{fixes.map((x) => <button key={x.l} type="button" className="btn btn-line" onClick={x.fn}>{x.l} ({x.n})</button>)}<button type="button" className="btn btn-main" onClick={clear}>Clear all filters</button></div></div>}
      </div>
    </main>
  )
}
