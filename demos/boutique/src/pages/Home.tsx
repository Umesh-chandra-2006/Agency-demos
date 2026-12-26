import { useState } from 'react'
import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { byId, fabrics, priceOf } from '../data'
import type { ColourId, FabricId } from '../data'
import { Garment, Swatch } from '../Garment'
import { photos } from '../photos'
import { Lookbook } from '../Lookbook'
import { Card, ColourPick } from '../ui'

export function Home() {
  const [f, setF] = useState<FabricId>('organza')
  const [c, setC] = useState<ColourId>('aqua')
  const p = byId('gulabi')!
  return (
    <main id="main">
      <Lookbook />
      <section className="wrap py-20">
        <div className="flex flex-wrap items-end justify-between gap-4"><h2>New on the rail</h2><Link to="/shop/" className="text-link">See all 18 pieces</Link></div>
        <ul className="cards mt-8"><Card p={byId('bijli')!} /><Card p={byId('sona')!} /><Card p={byId('jhoola')!} /><Card p={byId('kesar')!} /></ul>
      </section>
      <section className="cloth">
        <div className="wrap cloth-in">
          <div className="cloth-pic"><Garment kind="lehenga" look={{ print: 'jaal', colour: c, fabric: f }} label={`Gulabi lehenga in ${fabrics[f].name.toLowerCase()}`} /></div>
          <div>
            <h2>Same skirt, five moods</h2>
            <p className="mt-3 max-w-[44ch] text-lg">The cloth decides how it falls, shines and washes. Try it on Gulabi.</p>
            <fieldset className="cloth-list"><legend className="sr-only">Fabric</legend>{(Object.keys(fabrics) as FabricId[]).map((k) => (
              <label key={k}><input type="radio" name="hf" checked={f === k} onChange={() => setF(k)} /><Swatch look={{ print: 'jaal', colour: c, fabric: k }} /><span><b>{fabrics[k].name}</b><br />{fabrics[k].feel}</span></label>
            ))}</fieldset>
            <ColourPick list={['aqua', 'rani', 'indigo', 'haldi', 'parrot', 'coral']} value={c} onChange={setC} name="hc" />
            <p className="mt-5 text-lg" aria-live="polite">Good for: {fabrics[f].best.toLowerCase()}. {p.fabrics.includes(f) ? `Gulabi in ${fabrics[f].name.toLowerCase()} is ${rupees(priceOf(p, f))}.` : `We do not cut Gulabi in ${fabrics[f].name.toLowerCase()}, but other pieces come in it.`}</p>
            <Link to={p.fabrics.includes(f) && p.colours.includes(c) ? `/piece/gulabi/?fabric=${f}&colour=${c}` : `/shop/?fabric=${f}`} className="btn btn-main mt-5">{p.fabrics.includes(f) && p.colours.includes(c) ? 'See this Gulabi' : `Shop ${fabrics[f].name.toLowerCase()}`}</Link>
          </div>
        </div>
      </section>
      <section className="wrap duo py-20">
        <div><h2>Blouse says M, skirt says L</h2><p className="mt-3 max-w-[42ch] text-lg">Happens to most of us. Give us three measurements and we will tell you what to order, and why.</p><Link to="/size/" className="btn btn-line mt-6">Find your size</Link></div>
        <div><h2>Dress the dummy</h2><p className="mt-3 max-w-[42ch] text-lg">Put a top, a skirt or sari, a dupatta and jewellery together. Save it, change it, regret nothing.</p><Link to="/outfit/" className="btn btn-line mt-6">Build an outfit</Link></div>
      </section>
      <div className="wrap"><details className="photo-list"><summary>What the lookbook photos really show</summary><p className="mt-2 max-w-[64ch]">Old Indian cloth and jewellery kept by the Cleveland Museum of Art, shared under CC0. We pair them with our sample pieces for the mood. You cannot buy what is in the photos.</p><ul>{photos.map((p) => <li key={p.id}><a href={p.url}>{p.credit}</a></li>)}</ul></details></div>
    </main>
  )
}
