import { useMemo, useState } from 'react'
import { Link } from '@shared/router'
import { flats, price, short } from '../data'
import { CompareButton, Head, StatusTag } from '../ui'

type Sort = 'price' | 'size' | 'floor'
const MAX = 175, MIN = 110

export function Flats() {
  const [beds, setBeds] = useState(0)
  const [side, setSide] = useState('')
  const [free, setFree] = useState(true)
  const [max, setMax] = useState(MAX)
  const [low, setLow] = useState(1)
  const [sort, setSort] = useState<Sort>('price')
  const [down, setDown] = useState(false)
  const pass = (skip = '') => flats.filter((f) =>
    (skip === 'beds' || !beds || f.beds === beds) && (skip === 'side' || !side || f.balcony === side) && (skip === 'free' || !free || f.status === 'free') &&
    (skip === 'max' || max === MAX || price(f).total <= max * 1e5) && (skip === 'low' || f.floor >= low))
  const rows = useMemo(() => {
    const key = { price: (f: (typeof flats)[0]) => price(f).total, size: (f: (typeof flats)[0]) => f.sqft, floor: (f: (typeof flats)[0]) => f.floor }[sort]
    return pass().sort((a, b) => (key(a) - key(b)) * (down ? -1 : 1) || a.id.localeCompare(b.id))
  }, [beds, side, free, max, low, sort, down])
  const fixes = rows.length ? [] : ([['max', 'Any price', () => setMax(MAX)], ['beds', 'Any number of bedrooms', () => setBeds(0)], ['side', 'Either balcony side', () => setSide('')], ['low', 'Any floor', () => setLow(1)], ['free', 'Include held and sold flats', () => setFree(false)]] as const).map(([k, l, fn]) => ({ l, fn, n: pass(k).length })).filter((x) => x.n)
  const reset = () => { setBeds(0); setSide(''); setFree(true); setMax(MAX); setLow(1) }
  const th = (k: Sort, l: string) => <th scope="col" aria-sort={sort === k ? (down ? 'descending' : 'ascending') : undefined}><button type="button" onClick={() => (sort === k ? setDown(!down) : (setSort(k), setDown(false)))}>{l}<svg viewBox="0 0 10 12" width="10" aria-hidden="true" data-on={sort === k || undefined} style={{ transform: sort === k && down ? 'rotate(180deg)' : undefined }}><path d="M5 1l4 5H6v5H4V6H1z" fill="currentColor" /></svg></button></th>
  return (
    <main id="main">
      <Head title="All 36 flats"><p className="mt-3 max-w-[56ch] text-lg">The same flats as in the building, as a list. Prices include parking, GST and registration.</p></Head>
      <div className="wrap pb-20">
        <div className="filters">
          <fieldset className="pick"><legend>Bedrooms</legend>{[[0, 'Any'], [2, '2 BHK'], [3, '3 BHK']].map(([n, l]) => <label key={n}><input type="radio" name="beds" checked={beds === n} onChange={() => setBeds(Number(n))} /><span>{l}</span></label>)}</fieldset>
          <fieldset className="pick"><legend>Balcony faces</legend>{[['', 'Either'], ['East', 'East'], ['West', 'West']].map(([n, l]) => <label key={n}><input type="radio" name="side" checked={side === n} onChange={() => setSide(n)} /><span>{l}</span></label>)}</fieldset>
          <div><label htmlFor="max" className="flex justify-between"><span>Up to</span><b className="tabular-nums">{max === MAX ? 'any price' : short(max * 1e5)}</b></label><input id="max" type="range" className="range" min={MIN} max={MAX} step={5} value={max} aria-valuetext={max === MAX ? 'any price' : short(max * 1e5)} onChange={(e) => setMax(Number(e.target.value))} style={{ '--fill': `${((max - MIN) / (MAX - MIN)) * 100}%` } as React.CSSProperties} /></div>
          <div><label htmlFor="low" className="flex justify-between"><span>Floor</span><b>{low === 1 ? 'any' : `${low} and above`}</b></label><input id="low" type="range" className="range" min={1} max={9} value={low} aria-valuetext={low === 1 ? 'any floor' : `${low} and above`} onChange={(e) => setLow(Number(e.target.value))} style={{ '--fill': `${((low - 1) / 8) * 100}%` } as React.CSSProperties} /></div>
          <label className="tick"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} />Only free flats</label>
        </div>
        <p className="mt-6 mb-2 text-lg" role="status">{rows.length === 1 ? '1 flat' : `${rows.length} flats`}</p>
        {rows.length ? (
          <table className="list">
            <thead><tr><th scope="col">Flat</th>{th('floor', 'Floor')}<th scope="col" className="c-type">Type</th>{th('size', 'Carpet area')}<th scope="col" className="c-side">Balcony</th><th scope="col" className="c-stat">Status</th>{th('price', 'Total price')}<th scope="col"><span className="sr-only">Compare</span></th></tr></thead>
            <tbody>{rows.map((f) => (
              <tr key={f.id}>
                <th scope="row"><Link to={`/flat/${f.id.toLowerCase()}/`}>{f.id}</Link></th><td className="c-floor">{f.floor}</td><td className="c-type">{f.beds} BHK</td><td className="c-size">{f.sqft.toLocaleString('en-IN')} sq ft</td><td className="c-side">{f.balcony}</td><td className="c-stat"><StatusTag s={f.status} /></td>
                <td className="c-price">{f.status === 'sold' ? '' : short(price(f).total)}</td><td className="c-cmp">{f.status !== 'sold' && <CompareButton f={f} plain />}</td>
              </tr>
            ))}</tbody>
          </table>
        ) : (
          <div className="empty"><h2>No flat fits all of that</h2><p className="mt-2">Loosen one thing:</p><div className="mt-4 flex flex-wrap gap-3">{fixes.map((x) => <button key={x.l} type="button" className="btn btn-line" onClick={x.fn}>{x.l} ({x.n})</button>)}<button type="button" className="btn btn-main" onClick={reset}>Clear all filters</button></div></div>
        )}
      </div>
    </main>
  )
}
