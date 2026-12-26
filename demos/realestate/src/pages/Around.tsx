import { useState } from 'react'
import { Link } from '@shared/router'
import { places } from '../data'
import { Head } from '../ui'

export function Around() {
  const [id, setId] = useState('metro')
  const [walk, setWalk] = useState(false)
  const p = places.find((x) => x.id === id)!
  const dim = (x: (typeof places)[0]) => walk && !x.walk
  return (
    <main id="main">
      <Head title="What is around the corner"><p className="mt-3 max-w-[56ch] text-lg">A drawn map, not to scale. Places and travel times are samples for this demo.</p></Head>
      <div className="wrap around pb-20">
        <div className="map">
          <svg viewBox="0 0 820 500" role="img" aria-label="Sketch map with the building in the middle and six places around it">
            <path d="M40 360c30-50 110-60 170-20s40 110-20 130-180 10-150-110Z" className="mp-water" />
            <path d="M560 210h110v90H560z" className="mp-park" />
            <g className="mp-road"><path d="M0 250H820" /><path d="M450 0V500" /></g>
            <g className="mp-lane"><path d="M235 60V250M235 170H450M355 250V415H450M610 0V250M700 250V500M450 100H820M450 395H820M130 420l100-60h125" /></g>
            <path d={{ metro: 'M425 290V250H610V150', school: 'M425 290V250H235V170', hospital: 'M425 290V250H700V395', lake: 'M425 290V250H355V360H230L130 420', market: 'M425 290V250H355V415', office: 'M425 290V250H450V100H735V70' }[id]} className="mp-route" pathLength="1" key={id} />
            <g><path d="M405 270h40v44h-40z" className="mp-home" /><path d="M418 280h14v20h-14z" className="mp-lamp" /><text x="425" y="338" className="mp-text">Khidki</text></g>
          </svg>
          {places.map((x) => <button key={x.id} type="button" className="pin" aria-pressed={id === x.id} data-dim={dim(x) || undefined} style={{ left: `${(x.x / 820) * 100}%`, top: `${(x.y / 500) * 100}%` }} onClick={() => setId(x.id)}><span>{x.name.split(/,| with/)[0]}</span></button>)}
        </div>
        <div>
          <div aria-live="polite" className="place"><h2 className="text-3xl">{p.name}</h2><p className="mt-2 text-lg">{p.what}</p>
            <p className="mt-4 text-2xl font-medium tabular-nums">{p.walk ? `${p.walk} min on foot, ` : ''}{p.drive} min by car</p><p>{p.km} km from the gate</p></div>
          <label className="tick mt-6"><input type="checkbox" checked={walk} onChange={(e) => setWalk(e.target.checked)} />Only places I can walk to</label>
          <ul className="placelist">{places.filter((x) => !dim(x)).map((x) => <li key={x.id}><button type="button" aria-pressed={id === x.id} onClick={() => setId(x.id)}><span>{x.name}</span><span className="tabular-nums">{x.walk ? `${x.walk} min walk` : `${x.drive} min drive`}</span></button></li>)}</ul>
          <Link to="/visit/" className="btn btn-main mt-6">Book a visit and see for yourself</Link>
        </div>
      </div>
    </main>
  )
}
