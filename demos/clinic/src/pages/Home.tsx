import { useRef, useState } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, useMounted } from '@shared/hooks'
import { Link } from '@shared/router'
import { BodyMap } from '../BodyMap'
import type { Side } from '../BodyMap'
import { areaById, areas, doctorById, hours, nextFree, openNow, treatments } from '../data'
import type { AreaId } from '../data'
import { back, front } from '../figure'
import { useGone } from '../live'
import { Icon, Room, SlotLinks, Urgent } from '../ui'

const anywhere = areas.filter((a) => a.anywhere)
const placed = areas.filter((a) => !a.anywhere)

function Finder() {
  const [area, setArea] = useState<AreaId | null>(null)
  const [side, setSide] = useState<Side>('front')
  const [mode, setMode] = useState<'map' | 'list'>('map')
  const stage = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const mounted = useMounted()
  const gone = useGone()
  const [demo] = useDemoState('clinic')

  const pick = (id: AreaId) => {
    const parts = side === 'front' ? front : back
    if (!parts.some((p) => p.id === id)) {
      if (front.some((p) => p.id === id)) setSide('front')
      else if (back.some((p) => p.id === id)) setSide('back')
    }
    setArea(id === area ? null : id)
    // On phones the answer sits below. Bring it up so the 112 notice is on screen straight away.
    if (id !== area && matchMedia('(max-width: 899px)').matches)
      setTimeout(() => {
        const target = mode === 'map' && !areaById(id)?.anywhere ? map.current : card.current
        target?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      }, 30)
  }

  const a = areaById(area)
  const doc = a && doctorById(a.doctors[0])!
  const other = a && doctorById(a.doctors[1])!
  const onMap = Boolean(a && !a.anywhere && mode === 'map')

  return (
    <section ref={stage} className="stage wrap" data-picked={onMap || undefined} data-mode={mode} aria-labelledby="ask">
      <div className="stage-ask">
        <h1 id="ask" className="hero-title">Where does it hurt?</h1>
        <p className="lead mt-4">Tap the spot. We will show you who to see and when they are free.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {mode === 'map' && (
            <button type="button" className="btn btn-line" onClick={() => { setSide(side === 'front' ? 'back' : 'front'); setArea(null) }}>
              <Icon name="turn" /> {side === 'front' ? 'See the back' : 'See the front'}
            </button>
          )}
          <button type="button" className="btn btn-line" onClick={() => setMode(mode === 'map' ? 'list' : 'map')}>
            {mode === 'map' ? 'Use a list' : 'Use the body map'}
          </button>
        </div>
      </div>

      <div ref={map} className="stage-map">
        {mode === 'map' ? (
          <BodyMap side={side} area={area} onPick={pick} stage={stage} card={card} />
        ) : (
          <ul className="area-list">
            {placed.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={area === x.id} onClick={() => pick(x.id)}>{x.label}</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="stage-panel" aria-live="polite">
        {a && doc && other ? (
          <div ref={card} key={a.id} className="sheet answer">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="h2">{a.label}</h2>
                <p className="mt-1 text-soft">{a.about}</p>
              </div>
              <button type="button" className="icon-btn" aria-label="Clear choice" onClick={() => setArea(null)}><Icon name="close" /></button>
            </div>
            {a.urgent && <Urgent />}
            <div className="mt-5 flex items-center gap-4">
              <Room doc={doc} />
              <div>
                <p className="text-xl font-extrabold">{doc.name}</p>
                <p className="text-soft">{doc.role}</p>
              </div>
            </div>
            <p className="mt-5 mb-2 font-bold">Next free</p>
            <SlotLinks doc={doc} area={a.id} ready={mounted && demo !== 'slow'} slots={mounted && demo !== 'full' ? nextFree(doc, gone) : []} />
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link to={`/doctors/${doc.id}/`} className="link">See the full week</Link>
              <Link to={`/doctors/${other.id}/`} className="link">Or see {other.name}, {other.role.toLowerCase()}</Link>
            </div>
          </div>
        ) : (
          <div className="stage-else">
            <h2 className="text-lg font-bold">Not one spot?</h2>
            <ul className="mt-3 grid gap-2">
              {anywhere.map((x) => (
                <li key={x.id}><button type="button" className="btn btn-white w-full justify-start" onClick={() => pick(x.id)}>{x.label}</button></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

const visit = [
  ['Arrive', 'Come 10 minutes early and give your name at the front desk.'],
  ['Follow the room number', 'Each doctor has a numbered room. The plates are big and at eye level.'],
  ['Talk it through', 'You get the full slot. Ask everything, in the language you prefer.'],
  ['Leave with a plan', 'Medicines, exercises and the next date, written in plain words.'],
]

export function Home() {
  const mounted = useMounted()
  const now = mounted ? new Date() : null
  return (
    <main id="main">
      <Finder />

      <section className="bg-white py-16 md:py-24">
        <div className="wrap grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <h2 className="h1 max-w-[9ch]">How a visit works</h2>
          <ol className="visit">
            {visit.map(([t, d]) => (
              <li key={t}>
                <h3 className="text-xl font-extrabold">{t}</h3>
                <p className="mt-1 max-w-[52ch] text-soft">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-steel py-16 md:py-24">
        <div className="wrap">
          <h2 className="h1 max-w-[16ch]">Know the price before you walk in</h2>
          <ul className="price-list mt-8">
            {['health-check', 'physio-knee', 'ear-wax', 'acne', 'dressing'].map((id) => {
              const t = treatments.find((x) => x.id === id)!
              return (
                <li key={id}>
                  <Link to={`/treatments/?open=${id}`}>
                    <span className="text-xl font-extrabold">{t.name}</span>
                    <span className="text-soft">{t.steps.reduce((n, s) => n + s.minutes, 0)} minutes</span>
                    <span className="text-xl font-extrabold tabular-nums">{rupees(t.price)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <Link to="/treatments/" className="btn btn-ink mt-8">See all treatments</Link>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="wrap grid items-end gap-10 md:grid-cols-2">
          <div>
            <h2 className="h1">{now ? (openNow(now) ? 'We are open now' : 'We are closed now') : 'When we are open'}</h2>
            <p className="lead mt-4">12 Sevanthi Street, near the flower market. Ramp at the side door, lift inside.</p>
            <Link to="/visit/" className="btn btn-line mt-6">Directions and what to bring</Link>
          </div>
          <dl className="hours">
            {hours.map((h) => (
              <div key={h.days} data-today={(now && h.match.includes(now.getDay())) || undefined}>
                <dt>{h.days}</dt>
                <dd>{h.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  )
}
