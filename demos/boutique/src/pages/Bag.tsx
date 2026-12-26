import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, wait } from '@shared/hooks'
import { Link } from '@shared/router'
import { byId, colours, fabrics, priceOf } from '../data'
import { useStore } from '../store'
import { Head, Pic } from '../ui'

type F = 'name' | 'phone' | 'pin' | 'address'
const fields: Record<F, { label: string; auto: string; bad: string; ok: (v: string) => boolean; mode?: 'numeric' | 'tel' }> = {
  name: { label: 'Full name', auto: 'name', bad: 'Enter your name.', ok: (v) => v.trim().length > 1 },
  phone: { label: 'Mobile number', auto: 'tel', bad: 'Enter a 10 digit Indian mobile number.', ok: (v) => /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')), mode: 'tel' },
  pin: { label: 'PIN code', auto: 'postal-code', bad: 'Enter a 6 digit PIN code.', ok: (v) => /^[1-9]\d{5}$/.test(v.trim()), mode: 'numeric' },
  address: { label: 'House, street, city', auto: 'street-address', bad: 'Enter an address for delivery.', ok: (v) => v.trim().length > 7 },
}
export function Bag() {
  const { bag, ready, qty, total, count, empty } = useStore()
  const [demo] = useDemoState('boutique')
  const [step, setStep] = useState<'bag' | 'form' | 'done'>('bag')
  const [v, setV] = useState<Record<F, string>>({ name: '', phone: '', pin: '', address: '' })
  const [errs, setErrs] = useState<Partial<Record<F, string>>>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const tried = useRef(false)
  const [paid, setPaid] = useState(0)
  const ship = total >= 5000 || !total ? 0 : 150
  async function submit(e?: FormEvent) {
    e?.preventDefault()
    const x = Object.fromEntries((Object.keys(fields) as F[]).filter((k) => !fields[k].ok(v[k])).map((k) => [k, fields[k].bad])) as Partial<Record<F, string>>
    setErrs(x); setFailed(false)
    const first = Object.keys(x)[0]
    if (first) { document.getElementById(first)?.focus(); return }
    setBusy(true); await wait(800); setBusy(false)
    if (demo === 'payfail' && !tried.current) { tried.current = true; setFailed(true); return }
    setPaid(total + ship); setStep('done'); empty(); scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus())
  }
  if (step === 'done') return (
    <main id="main"><div className="page-head"><div className="wrap"><h1 tabIndex={-1}>All yours, in theory</h1><p className="mt-4 max-w-[52ch] text-xl">The demo order for {rupees(paid)} went through. Nothing was sent, nothing was charged, and no parcel is coming.</p></div></div>
      <div className="wrap pb-20 flex flex-wrap gap-3"><Link to="/" className="btn btn-main">Back to the mess</Link><Link to="/outfit/" className="btn btn-line">Build another outfit</Link></div></main>
  )
  if (!ready || !bag.length) return (
    <main id="main"><Head title={ready ? 'Your bag is empty' : 'Your bag'} />{ready && <div className="wrap pb-20"><p className="text-lg">Light to carry, at least.</p><div className="mt-5 flex flex-wrap gap-3"><Link to="/shop/" className="btn btn-main">Go to the shop</Link><Link to="/wishlist/" className="btn btn-line">Open wishlist</Link></div></div>}</main>
  )
  return (
    <main id="main">
      <Head title="Your bag" />
      <div className="wrap bag pb-20">
        <ul className="lines">{bag.map((l) => { const p = byId(l.id); return p && (
          <li key={l.key}>
            <Link to={`/piece/${p.id}/?colour=${l.colour}${l.fabric ? `&fabric=${l.fabric}` : ''}`} className="line-pic" aria-label={`Open ${p.name}`}><Pic p={p} colour={l.colour} fabric={l.fabric} /></Link>
            <div><p className="line-name">{p.name}</p><p>{colours[l.colour].name}{l.fabric && `, ${fabrics[l.fabric].name.toLowerCase()}`}{l.size && `, size ${l.size}`}</p>
              <div className="line-row"><div className="step" role="group" aria-label={`${p.name}, quantity`}><button type="button" onClick={() => qty(l.key, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${p.name}` : `One less ${p.name}`}><svg viewBox="0 0 20 20" width="16"><path d="M4 10h12" stroke="currentColor" strokeWidth="2.400" /></svg></button><output>{l.qty}</output><button type="button" disabled={l.qty >= 9} onClick={() => qty(l.key, l.qty + 1)} aria-label={`One more ${p.name}`}><svg viewBox="0 0 20 20" width="16"><path d="M4 10h12M10 4v12" stroke="currentColor" strokeWidth="2.400" /></svg></button></div><b className="tabular-nums">{rupees(priceOf(p, l.fabric) * l.qty)}</b></div></div>
          </li>) })}</ul>
        <div className="checkout">
          <dl className="sum"><div><dt>{count} {count === 1 ? 'piece' : 'pieces'}</dt><dd>{rupees(total)}</dd></div><div><dt>Delivery</dt><dd>{ship ? rupees(ship) : 'Free'}</dd></div><div className="sum-total"><dt>Total, taxes included</dt><dd>{rupees(total + ship)}</dd></div></dl>
          {ship > 0 && <p className="fine">Add {rupees(5000 - total)} more for free delivery.</p>}
          {step === 'bag' ? <button type="button" className="btn btn-main btn-big mt-5 w-full" onClick={() => { setStep('form'); requestAnimationFrame(() => document.getElementById('name')?.focus()) }}>Check out</button> : (
            <form className="mt-6" noValidate onSubmit={submit}>
              <h2 className="text-2xl">Where to?</h2><p className="mt-1">This is a demo. Nothing you enter is sent, and there is no payment.</p>
              {(Object.keys(fields) as F[]).map((k) => <div key={k} className="mt-4"><label htmlFor={k} className="font-semibold">{fields[k].label}</label><input id={k} className="text" autoComplete={fields[k].auto} inputMode={fields[k].mode} value={v[k]} aria-invalid={!!errs[k]} aria-describedby={errs[k] ? k + '-e' : undefined} onChange={(e) => setV({ ...v, [k]: e.target.value })} />{errs[k] && <p className="err" id={k + '-e'}>{errs[k]}</p>}</div>)}
              {failed ? <div className="note" role="alert"><p>The order did not go through. Your bag and address are still here.</p><button type="button" className="btn btn-main mt-3" onClick={() => void submit()}>Try again</button></div> : <button className="btn btn-main btn-big mt-6 w-full" disabled={busy}>{busy ? 'Placing the demo order...' : `Place demo order, ${rupees(total + ship)}`}</button>}
            </form>
          )}
        </div>
      </div>
    </main>
  )
}
