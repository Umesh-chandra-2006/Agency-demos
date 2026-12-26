import { useId } from 'react'
import { D, W, letters, plans, sunPatches } from './plan'
import type { Letter, Room } from './plan'
import { flats, floors } from './data'

const feet = (m: number) => {
  const inches = Math.round(m * 39.37)
  return `${Math.floor(inches / 12)}'${inches % 12 ? ` ${inches % 12}"` : ''}`
}
export const roomSize = (r: Room) => `${feet(r.w)} by ${feet(r.h)}`

function Walls({ l }: { l: Letter }) {
  const p = plans[l]
  const seg = (dir: 'h' | 'v', at: number, a: number, b: number) => (dir === 'h' ? `M${a} ${at}H${b}` : `M${at} ${a}V${b}`)
  const inner = p.walls.map((s) => {
    let c = s.from, d = ''
    for (const [a, b] of [...s.gaps].sort((q, w) => q[0] - w[0])) { d += seg(s.dir, s.at, c, a); c = b }
    return d + seg(s.dir, s.at, c, s.to)
  }).join('')
  const bal = p.rooms.find((r) => r.kind === 'balcony')!
  const east = p.x > 0, ex = east ? W : 0, south = p.y > 0, ey = south ? D : 0
  const outer = `M${p.x} ${ey}H${p.x + p.w}M${ex} ${south ? bal.y + bal.h : 0}V${south ? D : bal.y}M${p.x} 9H${p.x + p.w}`
  return (
    <>
      <path d={inner} className="pl-in" />
      <path d={outer} className="pl-out" />
      <path d={`M${ex} ${bal.y}V${bal.y + bal.h}`} className="pl-rail" />
      {p.wins.filter((w) => !w.door).map((w, i) => <path key={i} d={w.side === 'N' || w.side === 'S' ? seg('h', w.at, w.from, w.to) : seg('v', w.at, w.from, w.to)} className="pl-win" />)}
    </>
  )
}
const Items = ({ l }: { l: Letter }) => <>{plans[l].items.map((it, i) => <rect key={i} x={it.x} y={it.y} width={it.w} height={it.h} rx=".08" className={`pl-item pl-${it.tone}`} />)}</>

/** One flat from above. With an hour, direct sun is drawn through the windows. */
export function FlatDrawing({ letter, hour, mark, names = false }: { letter: Letter; hour?: number; mark?: string; names?: boolean }) {
  const p = plans[letter], id = useId()
  const patches = hour === undefined ? [] : sunPatches(p, hour)
  return (
    <svg className="plan" viewBox={`${p.x - 0.3} ${p.y - 0.3} ${p.w + 0.6} ${p.h + 0.6}`} role="img" aria-label={`Floor plan of a ${p.rooms.filter((r) => r.kind === 'bed').length} bedroom flat, north at the top`}>
      {p.rooms.map((r) => <rect key={r.name} x={r.x} y={r.y} width={r.w} height={r.h} className={`pl-room pl-${r.kind}`} data-mark={mark === r.name || undefined} />)}
      {patches.map((s, i) => (
        <g key={i}>
          <clipPath id={`${id}${i}`}><rect x={s.room.x} y={s.room.y} width={s.room.w} height={s.room.h} /></clipPath>
          <polygon points={s.points.map((q) => q.join()).join(' ')} clipPath={`url(#${id}${i})`} className="pl-sun" opacity={0.35 + s.strength * 0.5} />
        </g>
      ))}
      <Items l={letter} /><Walls l={letter} />
      {names && p.rooms.filter((r) => r.kind !== 'bath' && r.kind !== 'hall').map((r) => (
        <text key={r.name} x={r.tx} y={r.ty! + 0.14} className="pl-name" transform={r.kind === 'balcony' ? `rotate(-90 ${r.tx} ${r.ty})` : undefined}>
          {r.kind === 'bed' ? <><tspan x={r.tx} dy="-.18">{r.name.split(' ')[0]}</tspan><tspan x={r.tx} dy=".44">bedroom</tspan></> : r.name}
        </text>
      ))}
    </svg>
  )
}

/** A whole floor from above, used when 3D is off. Buttons sit on top as HTML. */
export function FloorDrawing({ floor, chosen }: { floor: number; chosen?: string }) {
  return (
    <svg className="plan" viewBox={`-.4 -.4 ${W + 0.8} ${D + 0.8}`} aria-hidden="true">
      {letters.map((l) => {
        const f = flats.find((x) => x.floor === floor && x.letter === l)!, p = plans[l]
        return <rect key={l} x={p.x} y={p.y} width={p.w} height={p.h} className={`pl-flat pl-${f.status}`} data-chosen={f.id === chosen || undefined} />
      })}
      <rect x="9.5" y="1.5" width="4" height="15" className="pl-core" />
      <path d="M10 12.600h1.100v1.700H10zM11.900 12.600H13v1.700h-1.100z" className="pl-in" fill="none" />
      {letters.map((l) => <g key={l}><Items l={l} /><Walls l={l} /></g>)}
    </svg>
  )
}

/** The south face of the building, as a flat drawing. Shown before and instead of the 3D. */
export function Elevation({ open, onFloor }: { open: number | null; onFloor?: (n: number) => void }) {
  const wins = [...plans.C.wins, ...plans.D.wins].filter((w) => w.side === 'S')
  const H = 3.1
  return (
    <svg className="elev" viewBox="-4 -5 33.500 38" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <rect x="-30" y="31.800" width="90" height="4" className="el-ground" />
      <rect x="9.700" y="-3.200" width="3.600" height="3" className="el-wall" /><rect x="2" y="-2.200" width="3" height="1.700" className="el-teal" />
      <path d="M0-.900H9.500V0H0zM13.500-.900h12V0h-12z" className="el-wall" />
      {floors.map((n, i) => (
        <g key={n} className="el-floor" data-open={open === n || undefined} onClick={() => onFloor?.(n)}>
          <rect x="0" y={i * H} width="25.500" height={H} className="el-wall" />
          <rect x="9.500" y={i * H} width="4" height={H} className="el-shade" /><rect x="10.800" y={i * H + 0.95} width="1.400" height="1.250" className="el-glass" />
          {wins.map((w, k) => {
            const free = flats.find((f) => f.floor === n && f.letter === (w.from < 10 ? 'C' : 'D'))!.status === 'free', half = (w.to - w.from) / 2
            return (
              <g key={k}>
                <rect x={w.from} y={i * H + 0.9} width={w.to - w.from} height="1.300" className={free ? 'el-glass el-lit' : 'el-glass'} />
                <path d={`M${w.from - half} ${i * H + 0.85}h${half - 0.05}v1.400h-${half - 0.05}zM${w.to + 0.05} ${i * H + 0.85}h${half - 0.05}v1.400h-${half - 0.05}z`} className="el-teal" />
              </g>
            )
          })}
          <rect x="-.15" y={(i + 1) * H - 0.28} width="25.800" height=".28" className="el-slab" />
        </g>
      ))}
      {[0.3, 4.6, 8.8, 13.8, 19.3, 24.7].map((x) => <rect key={x} x={x} y="27.900" width=".5" height="3.900" className="el-wall" />)}
      <rect x="9.600" y="27.900" width="3.800" height="3.900" className="el-shade" />
    </svg>
  )
}

/** Four small windows, lit when the flat is free. */
export const FloorWindows = ({ n }: { n: number }) => (
  <svg viewBox="0 0 34 12" width="34" height="12" aria-hidden="true" className="floor-wins">
    {letters.map((l, i) => { const s = flats.find((f) => f.floor === n && f.letter === l)!.status; return <rect key={l} x={i * 9 + 0.75} y=".75" width="5.500" height="10.500" data-s={s} /> })}
  </svg>
)
