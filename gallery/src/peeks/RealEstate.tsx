import { useState } from 'react'
import { floors, flats, freeOn } from '../../../demos/realestate/src/data'
import { plans } from '../../../demos/realestate/src/plan'

const wins = [...plans.C.wins, ...plans.D.wins].filter((w) => w.side === 'S')
const H = 3.1

/** The front of the building. Pull a floor forward, or switch to night to see which flats are free. */
export function RealEstatePeek() {
  const [night, setNight] = useState(false)
  const [out, setOut] = useState<number | null>(6)
  return (
    <div className="peek-khidki">
      <svg viewBox="-3 -2 31.500 33" role="group" aria-label="Floors of the building">
        <path d="M0-.900H9.500V0H0zM13.500-.900h12V0h-12z" className="kh-wall" />
        {[...floors].sort((a, b) => Number(a === out) - Number(b === out)).map((n) => {
          const y = (9 - n) * H
          return (
            <g key={n} role="button" tabIndex={0} aria-pressed={out === n} aria-label={`Floor ${n}, ${freeOn(n) || 'none'} free`} className="kh-floor" data-out={out === n || undefined} style={{ transformOrigin: `12.75px ${y + H / 2}px` }}
              onClick={() => setOut(out === n ? null : n)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOut(out === n ? null : n))}>
              <rect x="0" y={y} width="25.500" height={H} className="kh-wall" /><rect x="9.500" y={y} width="4" height={H} className="kh-shade" />
              {wins.map((w, k) => {
                const half = (w.to - w.from) / 2, free = flats.find((f) => f.floor === n && f.letter === (w.from < 10 ? 'C' : 'D'))!.status === 'free'
                return <g key={k}><rect x={w.from} y={y + 0.8} width={half * 2} height="1.400" className={free ? 'kh-lit' : 'kh-glass'} /><path d={`M${w.from - half} ${y + 0.75}h${half}v1.500h-${half}zM${w.to} ${y + 0.75}h${half}v1.500h-${half}z`} className="kh-teal" /></g>
              })}
              <rect x="0" y={y + H - 0.22} width="25.500" height=".22" className="kh-slab" />
            </g>
          )
        })}
      </svg>
      <div className="kh-bar" data-night={night || undefined}>
        <p aria-live="polite">{out ? <>Floor {out}: {freeOn(out) ? `${freeOn(out)} of 4 flats free` : 'sold out'}</> : 'Pick a floor'}</p>
        <button type="button" aria-pressed={night} onClick={() => setNight(!night)}>{night ? 'Back to day' : 'Make it night'}</button>
      </div>
    </div>
  )
}
