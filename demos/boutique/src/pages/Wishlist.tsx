import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { byId } from '../data'
import { useStore } from '../store'
import { Card, Head } from '../ui'
import { Dressed, outfitTotal } from './Outfit'

export function Wishlist() {
  const { wish, outfits, dropOutfit } = useStore()
  const list = wish.map(byId).filter((p) => p !== undefined)
  const nothing = !list.length && !outfits.length
  return (
    <main id="main">
      <Head title="Saved for later" />
      <div className="wrap pb-20">
        {nothing && <div className="empty"><h2>No crushes yet</h2><p className="mt-2 max-w-[48ch]">Tap the heart on a piece, or save an outfit. They stay on this device.</p><div className="mt-5 flex flex-wrap gap-3"><Link to="/shop/" className="btn btn-main">Look at the clothes</Link><Link to="/outfit/" className="btn btn-line">Build an outfit</Link></div></div>}
        {outfits.length > 0 && <section><h2>Outfits</h2><ul className="saved">{outfits.map((o) => <li key={o.key}><Link to={`/outfit/?saved=${o.key}`}><Dressed o={o} /><b>{o.name}</b><span className="tabular-nums">{rupees(outfitTotal(o))}</span></Link><button type="button" className="text-link" onClick={() => dropOutfit(o.key)}>Remove<span className="sr-only"> {o.name}</span></button></li>)}</ul></section>}
        {list.length > 0 && <section className={outfits.length ? 'mt-14' : ''}><h2>Pieces</h2><ul className="cards mt-6">{list.map((p) => <Card key={p.id} p={p} />)}</ul></section>}
      </div>
    </main>
  )
}
