import { useState } from 'react'
import { useStored } from '@shared/hooks'
import { Link } from '@shared/router'
import { sizes } from '../data'
import { useStore } from '../store'
import { Head } from '../ui'

type Part = 'bust' | 'waist' | 'hip'
const parts: Record<Part, { label: string; how: string; min: number; max: number }> = {
  bust: { label: 'Bust', how: 'Around the fullest part, tape level at the back.', min: 28, max: 54 },
  waist: { label: 'Waist', how: 'Where you tie a lehenga or petticoat, not where jeans sit.', min: 22, max: 50 },
  hip: { label: 'Hip', how: 'Around the widest part, feet together.', min: 30, max: 58 },
}
const keys = Object.keys(parts) as Part[]
/** The size that covers a measurement, or null when it is past XXL. */
const fits = (part: Part, v: number) => sizes.find((s) => v <= s[part] + 0.6) ?? null

export function Size() {
  const { setSize, size } = useStore()
  const [cm, setCm] = useStored('boutique:cm', false)
  const [v, setV] = useStored<Record<Part, string>>('boutique:body', { bust: '', waist: '', hip: '' })
  const [fit, setFit] = useState<'close' | 'easy'>('close')
  const [part, setPart] = useState<Part>('bust')
  const inches = (p: Part) => Number(v[p]) / (cm ? 2.54 : 1)
  const err = (p: Part) => { if (!v[p]) return ''; const n = inches(p), r = parts[p], k = cm ? 2.54 : 1; return !Number.isFinite(n) || n < r.min || n > r.max ? `Check this one. We expect ${Math.round(r.min * k)} to ${Math.round(r.max * k)} ${cm ? 'cm' : 'inches'}.` : '' }
  const swap = (to: boolean) => { if (to === cm) return; setV(Object.fromEntries(keys.map((p) => [p, v[p] && Number.isFinite(Number(v[p])) ? String(Math.round(Number(v[p]) * (to ? 2.54 : 1 / 2.54) * 2) / 2) : v[p]])) as Record<Part, string>); setCm(to) }
  const ready = keys.every((p) => v[p] && !err(p))
  const each = ready ? keys.map((p) => ({ p, s: fits(p, inches(p)) })) : []
  const past = each.filter((e) => !e.s)
  const idx = each.map((e) => (e.s ? sizes.indexOf(e.s) : 6))
  const need = Math.max(...idx, 0), all = new Set(idx)
  const at = Math.min(5, need + (fit === 'easy' ? 1 : 0)), pick = sizes[at]
  const topSize = sizes[Math.min(5, idx[0] ?? 0)], lowSize = sizes[Math.min(5, Math.max(idx[1] ?? 0, idx[2] ?? 0))]
  const small = ready && inches('bust') < 30.5 && inches('waist') < 24.5
  const ring = { bust: 'M152 150Q200 172 248 150', waist: 'M162 206Q200 224 238 206', hip: 'M150 270Q200 294 250 270' }
  return (
    <main id="main">
      <Head title="Find your size"><p className="mt-3 max-w-[52ch] text-lg">Measure over a thin top, breathe normally. Everything stays on this device.</p></Head>
      <div className="wrap size-in pb-20">
        <svg viewBox="100 26 200 300" className="size-form" role="img" aria-label={`Dress form with the ${parts[part].label.toLowerCase()} line marked`}>
          <path className="form" d="M187 44C187 30 213 30 213 44L214 84C216 96 236 100 244 110 250 132 240 158 238 178 236 200 236 210 240 232 248 262 250 280 248 300H152C150 280 152 262 160 232 164 210 164 200 162 178 160 158 150 132 156 110 164 100 184 96 186 84Z" />
          {keys.map((p) => <path key={p} d={ring[p]} className="tape" data-on={part === p || undefined} />)}
        </svg>
        <form onSubmit={(e) => e.preventDefault()}>
          <fieldset className="tabs"><legend className="sr-only">Unit</legend>{[[false, 'Inches'], [true, 'Centimetres']].map(([k, l]) => <label key={String(l)}><input type="radio" name="unit" checked={cm === k} onChange={() => swap(Boolean(k))} /><span>{l}</span></label>)}</fieldset>
          {keys.map((p) => (
            <div key={p} className="mt-5"><label htmlFor={p} className="font-semibold">{parts[p].label}</label><p id={p + '-h'} className="fine">{parts[p].how}</p>
              <div className="unit" data-bad={!!err(p) || undefined}><input id={p} inputMode="decimal" autoComplete="off" value={v[p]} onFocus={() => setPart(p)} aria-invalid={!!err(p)} aria-describedby={`${p}-h${err(p) ? ` ${p}-e` : ''}`} onChange={(e) => setV({ ...v, [p]: e.target.value.trim() })} /><span>{cm ? 'cm' : 'inches'}</span></div>
              {err(p) && <p className="err" id={p + '-e'}>{err(p)}</p>}</div>
          ))}
          <fieldset className="tabs mt-6"><legend className="mb-2 font-semibold">How should it sit?</legend>{([['close', 'Close to me'], ['easy', 'Room to dance']] as const).map(([k, l]) => <label key={k}><input type="radio" name="fit" checked={fit === k} onChange={() => setFit(k)} /><span>{l}</span></label>)}</fieldset>
        </form>
        <div className="size-out" aria-live="polite">
          {!ready ? <><h2>Three numbers to go</h2><p className="mt-2">Fill in bust, waist and hip and your size shows up here with the reason.</p></>
            : past.length ? <><h2>We would cut this for you</h2><p className="mt-3">Your {past.map((e) => parts[e.p].label.toLowerCase()).join(' and ')} {past.length > 1 ? 'are' : 'is'} past our XXL, so a ready size would pull. In a real shop we would stitch it to your measurements at the same price.</p><p className="mt-3">Saris, dupattas and jewellery fit as they are.</p><Link to="/shop/?kind=sari" className="btn btn-main mt-5">See saris</Link></>
            : <>
              <p className="size-big">{pick.id}</p>
              <ul className="mt-3 grid gap-1">{each.map((e) => <li key={e.p}>{parts[e.p].label}: <b>{e.s!.id}</b></li>)}</ul>
              <p className="mt-4">{small ? 'You are at the small end of XS. Expect to take the waist in a little.' : all.size === 1 ? `All three point to ${sizes[need].id}.` : `They do not agree, so we went with the largest, ${sizes[need].id}. Taking in is easy, letting out is not.`}{fit === 'easy' && (need < 5 ? ` You asked for room, so one size up: ${pick.id}.` : ' XXL is our largest, so there is no size up.')}</p>
              {topSize !== lowSize && <p className="mt-2">Buying separately? Take blouses and kurtas in {topSize.id} and skirts in {lowSize.id}.</p>}
              <button type="button" className="btn btn-main mt-5" onClick={() => setSize(pick.id)} disabled={size === pick.id}>{size === pick.id ? `${pick.id} is saved for the shop` : `Use ${pick.id} in the shop`}</button>
              {size === pick.id && <p className="mt-3"><Link to="/shop/" className="text-link">Go to the shop</Link></p>}
            </>}
        </div>
      </div>
      <section className="wrap pb-20"><h2>The chart, if you prefer charts</h2>
        <table className="chart"><thead><tr><th scope="col">Size</th>{keys.map((p) => <th scope="col" key={p}>{parts[p].label}</th>)}</tr></thead><tbody>{sizes.map((s) => <tr key={s.id} data-on={size === s.id || undefined}><th scope="row">{s.id}</th>{keys.map((p) => <td key={p}>{cm ? Math.round(s[p] * 2.54) : s[p]}</td>)}</tr>)}</tbody></table><p className="fine mt-2">{cm ? 'Centimetres' : 'Inches'}, body measurements.</p></section>
    </main>
  )
}
