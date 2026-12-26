import { useEffect, useState } from 'react'
import { rupees } from '@shared/hooks'
import { Link, useQuery } from '@shared/router'
import { SAMPLE_RATE, emi, flatById, flats, price, short } from '../data'
import { Head } from '../ui'

type Field = 'cost' | 'down' | 'rate' | 'years'
const rules: Record<Field, { label: string; min: number; max: number; step: number; unit: string; bad: string }> = {
  cost: { label: 'Agreement price', min: 1000000, max: 50000000, step: 50000, unit: '₹', bad: 'Enter a price between ₹10 lakh and ₹5 crore.' },
  down: { label: 'You pay up front', min: 10, max: 90, step: 1, unit: '%', bad: 'Enter between 10% and 90%. Lenders do not cover the whole price.' },
  rate: { label: 'Interest rate', min: 5, max: 16, step: 0.05, unit: '%', bad: 'Enter a yearly rate between 5% and 16%.' },
  years: { label: 'Years to repay', min: 3, max: 30, step: 1, unit: 'years', bad: 'Enter between 3 and 30 whole years.' },
}

export function Emi() {
  const q = useQuery()
  const [flat, setFlat] = useState('7C')
  const [v, setV] = useState<Record<Field, string>>({ cost: String(price(flatById('7C')!).agreement), down: '25', rate: String(SAMPLE_RATE), years: '20' })
  const [all, setAll] = useState(false)
  const choose = (id: string) => { setFlat(id); const f = flatById(id); if (f) setV((o) => ({ ...o, cost: String(price(f).agreement) })) }
  useEffect(() => { const f = flatById(q.get('flat') ?? ''); if (f && f.status !== 'sold') choose(f.id) }, [q])
  const num = (k: Field) => Number(v[k].replace(/,/g, ''))
  const err = (k: Field) => { const n = num(k), r = rules[k]; return v[k].trim() === '' || !Number.isFinite(n) || n < r.min || n > r.max || (k === 'years' && n % 1 !== 0) ? r.bad : '' }
  const ok = !(Object.keys(rules) as Field[]).some(err)
  const loan = ok ? num('cost') * (1 - num('down') / 100) : 0
  const pay = ok ? emi(loan, num('rate'), num('years')) : 0
  const rows: { year: number; interest: number; repaid: number; left: number }[] = []
  if (ok) {
    let left = loan
    for (let y = 1; y <= num('years'); y++) {
      let i = 0
      for (let m = 0; m < 12; m++) { const c = (left * num('rate')) / 1200; i += c; left -= pay - c }
      rows.push({ year: y, interest: i, repaid: pay * 12 - i, left: Math.max(0, left) })
    }
  }
  const interest = pay * num('years') * 12 - loan
  const seen = all ? rows : rows.slice(0, 5)
  return (
    <main id="main">
      <Head title="What it costs a month" />
      <div className="wrap emi pb-20">
        <div className="emi-in">
          <div className="field"><label htmlFor="flat">Start from a flat</label><select id="flat" value={flat} onChange={(e) => choose(e.target.value)}><option value="">My own price</option>{flats.filter((f) => f.status !== 'sold').map((f) => <option key={f.id} value={f.id}>{f.id}, {f.beds} BHK, {short(price(f).agreement)}</option>)}</select></div>
          {(Object.keys(rules) as Field[]).map((k) => {
            const r = rules[k], e = err(k), n = num(k)
            const lo = k === 'cost' ? 5000000 : r.min, hi = k === 'cost' ? 25000000 : r.max
            return (
              <div className="field" key={k}>
                <label htmlFor={k}>{r.label}</label>
                <div className="num" data-bad={!!e || undefined}>{r.unit === '₹' && <span>₹</span>}<input id={k} inputMode="decimal" autoComplete="off" value={k === 'cost' && !e ? n.toLocaleString('en-IN') : v[k]} aria-invalid={!!e} aria-describedby={e ? k + '-e' : undefined} onChange={(x) => { setV({ ...v, [k]: x.target.value.replace(/,/g, '') }); if (k === 'cost') setFlat('') }} />{r.unit !== '₹' && <span>{r.unit}</span>}</div>
                <input type="range" className="range" aria-label={`${r.label}, slider`} min={lo} max={hi} step={r.step} value={e ? lo : Math.min(hi, Math.max(lo, n))} onChange={(x) => { setV({ ...v, [k]: x.target.value }); if (k === 'cost') setFlat('') }} style={{ '--fill': `${e ? 0 : ((Math.min(hi, Math.max(lo, n)) - lo) / (hi - lo)) * 100}%` } as React.CSSProperties} />
                {e && <p id={k + '-e'} className="err">{e}</p>}
              </div>
            )
          })}
          <p className="fine">{SAMPLE_RATE}% is only an example to start with, not an offer from any bank. For homes above ₹75 lakh, lenders usually ask for at least 25% up front.</p>
        </div>
        <div className="emi-out" aria-live="polite">
          {ok ? (
            <>
              <p className="emi-big"><span>{rupees(pay)}</span> a month for {num('years')} years</p>
              <div className="emi-bar" aria-hidden="true"><span style={{ flexGrow: loan }} /><span style={{ flexGrow: Math.max(interest, 1) }} /></div>
              <dl className="emi-sum">
                <div><dt><i data-k="loan" />Loan</dt><dd>{rupees(loan)}</dd></div>
                <div><dt><i data-k="interest" />Interest over all the years</dt><dd>{rupees(interest)}</dd></div>
                <div><dt>You pay up front</dt><dd>{rupees(num('cost') - loan)}</dd></div>
                <div><dt>GST and registration, also up front</dt><dd>{rupees(num('cost') * 0.125)}</dd></div>
              </dl>
              <h2 className="mt-10 text-2xl">Year by year</h2>
              <table className="years"><thead><tr><th scope="col">Year</th><th scope="col">Goes to interest</th><th scope="col">Clears the loan</th><th scope="col">Still owed</th></tr></thead>
                <tbody>{seen.map((r) => <tr key={r.year}><th scope="row">{r.year}</th><td>{rupees(r.interest)}</td><td>{rupees(r.repaid)}</td><td>{rupees(r.left)}</td></tr>)}</tbody></table>
              {rows.length > 5 && <button type="button" className="btn btn-line mt-4" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show the first five years' : `Show all ${rows.length} years`}</button>}
            </>
          ) : <div className="empty"><h2>One number needs fixing</h2><p className="mt-2">{(Object.keys(rules) as Field[]).map(err).find(Boolean)}</p></div>}
          <p className="mt-8"><Link to="/flats/" className="text-link">See flats by price</Link></p>
        </div>
      </div>
    </main>
  )
}
