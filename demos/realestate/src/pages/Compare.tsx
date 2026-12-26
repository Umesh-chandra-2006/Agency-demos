import type { ReactNode } from 'react'
import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { flatById, monthly, price, short } from '../data'
import type { Flat } from '../data'
import { FlatDrawing } from '../drawings'
import { useStore } from '../store'
import { sunWords } from '../SunPlan'
import { Head, StatusTag } from '../ui'

const rows: [string, (f: Flat) => ReactNode, ((f: Flat) => number)?, string?][] = [
  ['Status', (f) => <StatusTag s={f.status} />],
  ['Total price', (f) => short(price(f).total), (f) => price(f).total, 'lowest'],
  ['A month, 25% down', (f) => rupees(monthly(f)), (f) => monthly(f), 'lowest'],
  ['Bedrooms', (f) => f.beds, (f) => -f.beds, 'most'],
  ['Carpet area', (f) => `${f.sqft.toLocaleString('en-IN')} sq ft`, (f) => -f.sqft, 'largest'],
  ['Price for each sq ft', (f) => rupees(f.rate), (f) => f.rate, 'lowest'],
  ['Floor', (f) => f.floor],
  ['Balcony faces', (f) => f.balcony],
  ['At 8 am', (f) => sunWords(f.letter, 8)],
  ['At 4 pm', (f) => sunWords(f.letter, 16)],
]
export function Compare() {
  const { picks, toggle, clear } = useStore()
  const list = picks.map((id) => flatById(id)!).filter(Boolean)
  return (
    <main id="main">
      <Head title="Side by side" />
      <div className="wrap pb-20">
        {!list.length ? (
          <div className="empty"><h2>Nothing to compare yet</h2><p className="mt-2 max-w-[50ch]">Press Compare on any flat, up to three. They wait here, on this device, until you clear them.</p>
            <div className="mt-5 flex flex-wrap gap-3"><Link to="/flats/" className="btn btn-main">Choose from the list</Link><Link to="/" className="btn btn-line">Pick from the building</Link></div></div>
        ) : (
          <>
            <div className="cmp-scroll" tabIndex={0} role="region" aria-label="Comparison table">
              <table className="cmp">
                <thead><tr><th scope="col"><span className="sr-only">What</span></th>{list.map((f) => <th scope="col" key={f.id}><Link to={`/flat/${f.id.toLowerCase()}/`} className="cmp-id">{f.id}</Link><FlatDrawing letter={f.letter} /><button type="button" className="text-btn" onClick={() => toggle(f.id)}>Take off<span className="sr-only"> {f.id}</span></button></th>)}</tr></thead>
                <tbody>{rows.map(([l, show, rank, word]) => {
                  const best = rank && list.length > 1 ? Math.min(...list.map(rank)) : null
                  const tie = best !== null && list.filter((f) => rank!(f) === best).length === list.length
                  return <tr key={l}><th scope="row">{l}</th>{list.map((f) => <td key={f.id} data-best={(best !== null && !tie && rank!(f) === best) || undefined}>{show(f)}{best !== null && !tie && rank!(f) === best && <small>{word}</small>}</td>)}</tr>
                })}</tbody>
              </table>
            </div>
            <div className="mt-6 flex flex-wrap gap-3"><Link to="/visit/" className="btn btn-main">Visit {list.length === 1 ? list[0].id : 'these flats'}</Link>{list.length < 3 ? <Link to="/flats/" className="btn btn-line">Add another flat</Link> : <p className="self-center">Three is the most. Take one off to add another.</p>}<button type="button" className="text-btn" onClick={clear}>Clear all</button></div>
          </>
        )}
      </div>
    </main>
  )
}
