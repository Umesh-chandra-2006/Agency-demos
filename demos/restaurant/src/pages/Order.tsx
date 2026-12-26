import { useMemo, useRef, useState } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, useStored } from '@shared/hooks'
import { Link, useRoute } from '@shared/router'
import { bill, choices, dishById, unitPrice } from '../data'
import type { Line } from '../data'
import { DishPic } from '../DishArt'
import { useOrder } from '../store'
import { Head, Stepper } from '../ui'

type Mode = 'here' | 'away'

function message(lines: Line[], mode: Mode, name: string, pickup: string, table: string | null) {
  const b = bill(lines)
  return [
    '*DEMO ORDER, Erivu Canteen*',
    mode === 'here' ? `Eating here${table ? `, ${table}` : ''}` : `Takeaway, ${pickup}`,
    name.trim() ? `Name: ${name.trim()}` : false,
    '',
    ...lines.map((l) => {
      const c = choices(l)
      return `${l.qty} x *${dishById(l.dish)!.name}*, ${rupees(unitPrice(l) * l.qty)}${c.length ? `\n   _${c.join(', ')}_` : ''}`
    }),
    '',
    `Food: ${rupees(b.food)}`,
    `GST 5%: ${rupees(b.gst)}`,
    `*Total: ${rupees(b.total)}*`,
  ].filter((x) => x !== false).join('\n').replace(/\n{3,}/g, '\n\n')
}

/** Shows *bold* and _italic_ the way WhatsApp does. */
const Rich = ({ text }: { text: string }) => (
  <>{text.split(/(\*[^*\n]+\*|_[^_\n]+_)/).map((p, i) => (p.startsWith('*') ? <b key={i}>{p.slice(1, -1)}</b> : p.startsWith('_') ? <i key={i}>{p.slice(1, -1)}</i> : p))}</>
)

export function Order() {
  const { lines, ready, setQty, booking, setBooking, clear } = useOrder()
  const { go } = useRoute()
  const [demo] = useDemoState('restaurant')
  const [mode, setMode] = useStored<Mode>('restaurant:mode', 'here')
  const [name, setName] = useStored('restaurant:name', '', 'session')
  const [pickup, setPickup] = useState('ready in 20 minutes')
  const [copied, setCopied] = useState<'no' | 'yes' | 'blocked'>('no')
  const raw = useRef<HTMLTextAreaElement>(null)
  const b = bill(lines)
  const table = booking ? `table ${booking.table}, ${booking.time}, ${booking.people} ${booking.people === 1 ? 'person' : 'people'}` : null
  const text = useMemo(() => message(lines, mode, name, pickup, table), [lines, mode, name, pickup, table])

  const copy = async () => {
    try {
      if (demo === 'nocopy') throw new Error('blocked')
      await navigator.clipboard.writeText(text)
      setCopied('yes')
      setTimeout(() => setCopied('no'), 4000)
    } catch {
      setCopied('blocked')
      setTimeout(() => { raw.current?.focus(); raw.current?.select() }, 30)
    }
  }

  if (!ready || !lines.length)
    return (
      <main id="main">
        <Head title={ready ? 'Your leaf is empty' : 'Your order'}>
          {ready && <><p className="mt-4 text-xl">Rice first, then two curries and something crisp. That is how we would start.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link to="/" className="btn btn-red">Fill the leaf</Link><Link to="/menu/" className="btn btn-plain">Read the menu</Link></div></>}
        </Head>
      </main>
    )

  return (
    <main id="main">
      <Head title="Your order" />
      <div className="wrap order">
        <section aria-label="Dishes">
          <ul className="lines">
            {lines.map((l) => {
              const d = dishById(l.dish)!
              const c = choices(l)
              return (
                <li key={l.key}>
                  <DishPic dish={d} />
                  <div className="min-w-0">
                    <h2 className="sign text-2xl">{d.name}</h2>
                    {c.length > 0 && <p className="text-bark">{c.join(', ')}</p>}
                    <button type="button" className="link" onClick={() => go(`/order/?${new URLSearchParams({ dish: l.dish, line: l.key })}`, { keepScroll: true })}>Change<span className="sr-only"> {d.name}</span></button>
                  </div>
                  <Stepper value={l.qty} onChange={(n) => setQty(l.key, n)} name={d.name} />
                  <b className="tabular-nums">{rupees(unitPrice(l) * l.qty)}</b>
                </li>
              )
            })}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-6"><Link to="/menu/" className="link">Add more dishes</Link><button type="button" className="link" onClick={clear}>Clear everything</button></div>

          <fieldset className="picks mt-8"><legend className="sign text-3xl">Eating here or taking away?</legend>
            <label><input type="radio" name="mode" checked={mode === 'here'} onChange={() => setMode('here')} />Eating here</label>
            <label><input type="radio" name="mode" checked={mode === 'away'} onChange={() => setMode('away')} />Takeaway</label>
          </fieldset>
          {mode === 'here' ? (
            booking ? <p className="mt-4 text-lg">You have {table}. <button type="button" className="link" onClick={() => setBooking(null)}>Give up the table</button></p>
              : <p className="mt-4 text-lg">No table yet. <Link to="/tables/" className="link">Choose one on the floor plan</Link></p>
          ) : (
            <div className="mt-4"><label htmlFor="pickup" className="font-bold">Pick up</label>
              <select id="pickup" className="box max-w-72" value={pickup} onChange={(e) => setPickup(e.target.value)}>{['ready in 20 minutes', 'ready in 45 minutes', 'at 1:30 pm', 'at 7:30 pm', 'at 8:30 pm'].map((x) => <option key={x}>{x}</option>)}</select></div>
          )}
          <div className="mt-5"><label htmlFor="oname" className="font-bold">Name for the order (optional)</label><input id="oname" className="box max-w-72" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={40} /></div>
        </section>

        <section className="chat" aria-labelledby="chat-h">
          <h2 id="chat-h" className="sign text-3xl">Ready for WhatsApp</h2>
          <div className="bubble"><Rich text={text} /></div>
          <dl className="sum">
            <div><dt>Food</dt><dd>{rupees(b.food)}</dd></div><div><dt>GST, 5%</dt><dd>{rupees(b.gst)}</dd></div><div><dt>To pay</dt><dd>{rupees(b.total)}</dd></div>
          </dl>
          <button type="button" className="btn btn-green w-full" onClick={copy}>{copied === 'yes' ? 'Copied' : 'Copy message'}</button>
          <a className="btn btn-plain mt-2 w-full" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Open in WhatsApp</a>
          <p className="sr-only" role="status">{copied === 'yes' ? 'Message copied.' : ''}</p>
          {copied === 'blocked' && (
            <div className="mt-4" role="alert"><p className="font-bold">Your browser did not allow copying. Press and hold the text below, then copy it.</p>
              <textarea ref={raw} readOnly className="box" rows={8} value={text} aria-label="Order message" /></div>
          )}
          <p className="mt-4">This is a demo. Nothing is sent to a restaurant. WhatsApp opens with no contact chosen, so the message goes nowhere unless you pick someone and send it.</p>
        </section>
      </div>
    </main>
  )
}
