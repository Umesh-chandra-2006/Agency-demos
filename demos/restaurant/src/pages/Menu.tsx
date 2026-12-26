import { useMemo, useState } from 'react'
import { rupees } from '@shared/hooks'
import { Link } from '@shared/router'
import { allergens, dishes, kinds, plain } from '../data'
import type { Allergen, Dish } from '../data'
import { DishPic } from '../DishArt'
import { useOrder } from '../store'
import { Head, Heat, HeatSlider, VegMark } from '../ui'

type Diet = 'all' | 'veg' | 'non'

export function Menu() {
  const { lines, add, isOut } = useOrder()
  const [diet, setDiet] = useState<Diet>('all')
  const [heat, setHeat] = useState(4)
  const [avoid, setAvoid] = useState<Allergen[]>([])
  const [word, setWord] = useState('')
  const [more, setMore] = useState(false)
  const hidden = (heat < 4 ? 1 : 0) + avoid.length

  const tests = useMemo(() => ({
    diet: (d: Dish) => diet === 'all' || d.veg === (diet === 'veg'),
    heat: (d: Dish) => d.heat <= heat,
    avoid: (d: Dish) => !d.has.some((a) => avoid.includes(a)),
    word: (d: Dish) => (d.name + ' ' + d.about).toLowerCase().includes(word.trim().toLowerCase()),
  }), [diet, heat, avoid, word])
  const pass = (skip?: string) => dishes.filter((d) => Object.entries(tests).every(([k, f]) => k === skip || f(d)))
  const list = pass()
  const clear = () => { setDiet('all'); setHeat(4); setAvoid([]); setWord('') }
  const relax = [
    { k: 'word', on: word.trim(), label: 'Clear the search', go: () => setWord('') },
    { k: 'heat', on: heat < 4, label: 'Allow any heat', go: () => setHeat(4) },
    { k: 'diet', on: diet !== 'all', label: 'Show veg and non-veg', go: () => setDiet('all') },
    { k: 'avoid', on: avoid.length, label: 'Stop avoiding allergens', go: () => setAvoid([]) },
  ].filter((r) => r.on).map((r) => ({ ...r, n: pass(r.k).length })).filter((r) => r.n)

  return (
    <main id="main">
      <Head title="The board" />
      <div className="wrap menu">
        <form className="menu-filters" data-more={more || undefined} onSubmit={(e) => e.preventDefault()}>
          <div><label htmlFor="word" className="font-bold">Find a dish</label><input id="word" type="search" className="box" value={word} onChange={(e) => setWord(e.target.value)} placeholder="coconut" autoComplete="off" /></div>
          <fieldset className="picks tight"><legend>Eat</legend>
            {([['all', 'Everything'], ['veg', 'Veg'], ['non', 'Non-veg']] as const).map(([v, l]) => <label key={v}><input type="radio" name="diet" checked={diet === v} onChange={() => setDiet(v)} />{l}</label>)}
          </fieldset>
          <button type="button" className="btn btn-plain more-filters" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Hide' : 'Set'} heat and allergens{hidden && !more ? `, ${hidden} on` : ''}</button>
          <div className="extra"><HeatSlider id="mheat" label="Up to" value={heat} onChange={setHeat} /></div>
          <fieldset className="picks tight extra"><legend>Leave out dishes with</legend>
            {allergens.map((a) => <label key={a}><input type="checkbox" checked={avoid.includes(a)} onChange={() => setAvoid(avoid.includes(a) ? avoid.filter((x) => x !== a) : [...avoid, a])} />{a}</label>)}
          </fieldset>
        </form>
        <div className="board">
          <p className="board-count" role="status">{list.length === dishes.length ? `All ${list.length} dishes` : `${list.length} of ${dishes.length} dishes`}</p>
          {!list.length && (
            <div className="py-10">
              <p className="sign text-4xl">Nothing on the board fits</p>
              <p className="mt-2 text-lg">{relax.length ? 'One small change brings some back.' : 'Start again and add one filter at a time.'}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {relax.map((r) => <button key={r.k} type="button" className="btn btn-yellow" onClick={r.go}>{r.label}, {r.n} {r.n === 1 ? 'dish' : 'dishes'}</button>)}
                <button type="button" className="btn btn-outline" onClick={clear}>Clear all filters</button>
              </div>
            </div>
          )}
          {kinds.map((k) => {
            const some = list.filter((d) => d.kind === k.id)
            return some.length ? (
              <section key={k.id} aria-labelledby={'k-' + k.id}>
                <h2 id={'k-' + k.id} className="sign board-h">{k.label}</h2>
                <ul className="rows">
                  {some.map((d) => {
                    const n = lines.filter((l) => l.dish === d.id).reduce((t, l) => t + l.qty, 0)
                    const out = isOut(d.id)
                    return (
                      <li key={d.id} data-out={out || undefined}>
                        <DishPic dish={d} />
                        <div className="row-text">
                          <h3><Link to={`/menu/?dish=${d.id}`} aria-current={undefined} className="row-name">{d.name}</Link></h3>
                          <p>{d.about}</p>
                          <p className="row-marks"><VegMark veg={d.veg} /><Heat n={d.heat} />{d.has.length > 0 && <span>{d.has.join(', ')}</span>}</p>
                        </div>
                        <div className="row-buy">
                          <b className="tabular-nums">{rupees(d.price)}</b>
                          <button type="button" className="btn btn-yellow" disabled={out} onClick={() => add(plain(d))}>{out ? 'Sold out' : n ? `Add, ${n} on leaf` : 'Add'}<span className="sr-only"> {d.name}</span></button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ) : null
          })}
          <p className="pt-8">Tap a name to set the portion, heat and extras. Allergen marks are sample data on a demo website.</p>
        </div>
      </div>
      {lines.length > 0 && <Bar />}
    </main>
  )
}
function Bar() {
  const { count, total } = useOrder()
  return <div className="go-bar"><Link to="/order/" className="btn btn-red">{count} on your leaf, {rupees(total)}. See order</Link></div>
}
