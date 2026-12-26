import { useMounted, useStored } from '@shared/hooks'
import { Link } from '@shared/router'
import { hours, openNow } from '../data'
import { Icon, Page } from '../ui'

const items = ['Old reports and scans', 'Medicines you take, or a photo of them', 'Glasses and hearing aid', 'Vaccination card, for children', 'Someone to come with you, if that helps']
const ways = [
  ['By bus', 'Get down at the Flower Market stop. Walk past the banana stalls and turn left at the water tank. It takes 4 minutes.'],
  ['By auto', 'Ask for the side gate on Tank Road. The drop-off is covered and has a ramp.'],
  ['By car or bike', 'Bike parking is in front. Cars can use the paid parking behind the market.'],
]

export function Visit() {
  const [packed, setPacked] = useStored<string[]>('clinic:bring', [])
  const mounted = useMounted()
  const now = mounted ? new Date() : null
  return (
    <Page title="Getting here" lead="12 Sevanthi Street, near the flower market, Coimbatore.">
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <figure>
          <svg viewBox="0 0 760 440" className="map" role="img" aria-label="Sketch map. From the bus stop, walk past the flower market and turn left at the water tank. The clinic is on the right.">
            <g fill="#fff"><path d="M0 300h760v44H0zM430 0h40v440h-40zM430 128h330v36H430zM120 344h34v96h-34z" /></g>
            <g fill="#BFE3D3"><rect x="40" y="180" width="250" height="100" rx="12" /><rect x="500" y="190" width="230" height="86" rx="12" /></g>
            <circle cx="386" cy="246" r="26" fill="#BFE3D3" />
            <path d="M96 322H450V146h110" fill="none" stroke="#A3174F" strokeWidth="7" strokeDasharray="2 15" strokeLinecap="round" />
            <circle cx="84" cy="322" r="14" fill="#12323A" />
            <rect x="560" y="58" width="112" height="62" rx="10" fill="#A3174F" />
            <g fontSize="20" fontWeight="700" fill="#12323A">
              <text x="56" y="238">Flower market</text><text x="336" y="204">Water tank</text><text x="60" y="376">Bus stop</text><text x="524" y="240">Side gate, ramp</text>
              <text x="600" y="152" fontWeight="500">Sevanthi Street</text><text x="560" y="329" fontWeight="500">Market Road</text>
              <text x="616" y="97" fill="#fff" textAnchor="middle">Clinic</text>
            </g>
          </svg>
          <figcaption className="note mt-2">Sketch map of an invented street. It will not work for real directions.</figcaption>
        </figure>
        <div className="sheet self-start">
          <h2 className="h2">{now ? (openNow(now) ? 'Open now' : 'Closed now') : 'Timings'}</h2>
          <dl className="mt-3 grid gap-3">
            {hours.map((h) => <div key={h.days}><dt className="font-bold">{h.days}</dt><dd>{h.text}</dd></div>)}
          </dl>
          <Link to="/book/" className="btn btn-beet mt-6">Book a visit</Link>
        </div>
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="h2">How to reach us</h2>
          <dl className="mt-4 grid gap-5">{ways.map(([t, d]) => <div key={t}><dt className="font-bold">{t}</dt><dd className="max-w-[46ch]">{d}</dd></div>)}</dl>
        </div>
        <fieldset className="bring">
          <legend className="h2">What to bring</legend>
          <p className="mt-1 mb-3 text-soft" role="status">{packed.length === items.length ? 'All packed. See you soon.' : `${packed.length} of ${items.length} packed`}</p>
          {items.map((i) => (
            <label key={i}><input type="checkbox" checked={packed.includes(i)} onChange={() => setPacked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))} />{i}</label>
          ))}
        </fieldset>
      </div>

      <section className="mt-14 rounded-2xl bg-ink p-6 text-white md:p-10">
        <h2 className="h1">When not to come here</h2>
        <p className="lead mt-3">For severe or sudden symptoms, or a serious injury, call 112 now. Ask someone nearby to stay with you.</p>
        <a href="tel:112" className="btn btn-white mt-6 text-ink"><Icon name="phone" /> Call 112</a>
      </section>
    </Page>
  )
}
