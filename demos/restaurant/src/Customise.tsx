import { useEffect, useRef, useState } from 'react'
import { rupees } from '@shared/hooks'
import { useQuery, useRoute } from '@shared/router'
import { dishById, plain, unitPrice } from './data'
import type { Dish, Line } from './data'
import { DishPic } from './DishArt'
import { useOrder } from './store'
import { Heat, HeatSlider, Stepper, VegMark, allergenText } from './ui'

/** Opens over any page when the address has ?dish=. Adding &line= edits a dish already on the leaf. */
export function Customise() {
  const q = useQuery()
  const { path, go } = useRoute()
  const { lines, ready } = useOrder()
  const dish = dishById(q.get('dish'))
  const line = lines.find((l) => l.key === q.get('line'))
  const box = useRef<HTMLDialogElement>(null)
  const open = Boolean(dish && ready)

  useEffect(() => {
    if (open && !box.current?.open) box.current?.showModal()
    if (!open && box.current?.open) box.current.close()
  }, [open])

  const shut = () => {
    const p = new URLSearchParams(location.search)
    p.delete('dish'); p.delete('line')
    go(path + (p.size ? '?' + p : ''), { keepScroll: true })
  }
  return (
    <dialog ref={box} className="custom" aria-labelledby="custom-name" onCancel={(e) => { e.preventDefault(); shut() }} onClick={(e) => e.target === box.current && shut()}>
      {open && dish && <Panel key={dish.id + (line?.key ?? '')} dish={dish} line={line} shut={shut} />}
    </dialog>
  )
}

function Panel({ dish, line, shut }: { dish: Dish; line?: Line; shut: () => void }) {
  const { add, replace, setQty: setLineQty, isOut } = useOrder()
  const [c, setC] = useState(() => (line ? { dish: line.dish, large: line.large, heat: line.heat, extras: line.extras, without: line.without, note: line.note } : plain(dish)))
  const [qty, setQty] = useState(line?.qty ?? 1)
  const flip = (k: 'extras' | 'without', v: string) => setC({ ...c, [k]: c[k].includes(v) ? c[k].filter((x) => x !== v) : [...c[k], v] })
  const out = isOut(dish.id)
  const pic = useRef<HTMLDivElement>(null)

  return (
    <form
      method="dialog"
      onSubmit={(e) => {
        e.preventDefault()
        if (line) replace(line.key, c, qty)
        else {
          const r = pic.current!.getBoundingClientRect()
          add(c, qty, { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width })
        }
        shut()
      }}
    >
      <div ref={pic} className="custom-pic"><DishPic dish={dish} /></div>
      <button type="button" className="custom-x" onClick={shut} aria-label="Close"><svg viewBox="0 0 20 20" width="20"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.6" /></svg></button>
      <div className="custom-body">
        <h2 id="custom-name" className="sign text-4xl">{dish.name}</h2>
        <p className="mt-1 flex items-center gap-2 font-semibold"><VegMark veg={dish.veg} /> <Heat n={dish.heat} /></p>
        <p className="mt-2">{dish.about}</p>
        <p className="text-bark">{allergenText(dish)}.</p>

        {dish.large && (
          <fieldset className="picks"><legend>Portion</legend>
            {[false, true].map((L) => (
              <label key={String(L)}><input type="radio" name="size" checked={c.large === L} onChange={() => setC({ ...c, large: L })} />{L ? `Large, ${rupees(dish.price + dish.large!)}` : `Regular, ${rupees(dish.price)}`}</label>
            ))}
          </fieldset>
        )}
        {dish.heat > 0 && <div className="mt-5"><HeatSlider id="c-heat" label="Cook it" value={c.heat} onChange={(heat) => setC({ ...c, heat })} /></div>}
        {dish.extras && (
          <fieldset className="picks"><legend>Add</legend>
            {dish.extras.map(([x, p]) => <label key={x}><input type="checkbox" checked={c.extras.includes(x)} onChange={() => flip('extras', x)} />{x}, {rupees(p)}</label>)}
          </fieldset>
        )}
        {dish.leaveOut && (
          <fieldset className="picks"><legend>Leave out</legend>
            {dish.leaveOut.map((x) => <label key={x}><input type="checkbox" checked={c.without.includes(x)} onChange={() => flip('without', x)} />{x}</label>)}
          </fieldset>
        )}
        <label className="mt-5 block font-bold" htmlFor="c-note">Note for the kitchen (optional)</label>
        <input id="c-note" className="box" maxLength={80} value={c.note} onChange={(e) => setC({ ...c, note: e.target.value })} autoComplete="off" />
      </div>
      <div className="custom-foot">
        {out ? <p className="font-bold">Sold out for today. It is usually back by noon tomorrow.</p> : (
          <>
            <Stepper value={qty} onChange={setQty} name={dish.name} min={1} />
            <button className="btn btn-red grow" aria-live="polite">{line ? 'Save changes' : 'Put on my leaf'}, {rupees(unitPrice(c) * qty)}</button>
            {line && <button type="button" className="btn btn-plain" onClick={() => { setLineQty(line.key, 0); shut() }}>Remove</button>}
          </>
        )}
      </div>
    </form>
  )
}
