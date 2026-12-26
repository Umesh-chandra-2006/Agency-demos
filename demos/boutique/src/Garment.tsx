import { useId } from 'react'
import type { ReactNode } from 'react'
import { colours } from './data'
import type { ColourId, FabricId, Kind, Print } from './data'

type Look = { print: Print; colour: ColourId; fabric?: FabricId }
const scaleOf: Record<FabricId, number> = { silk: 1, organza: 1.15, georgette: 0.9, chanderi: 0.95, mulmul: 1.05 }

/** Cloth is an SVG pattern built from colour, print and fabric, so a swatch really changes the garment. */
function Cloth({ id, look, tilt = 0 }: { id: string; look: Look; tilt?: number }) {
  const c = colours[look.colour], m = c.motif, k = scaleOf[look.fabric ?? 'silk']
  const size = { plain: 20, buti: 30, bandhani: 26, leheriya: 28, patti: 22, jaal: 40 }[look.print]
  const art: Record<Print, ReactNode> = {
    plain: null,
    buti: <g fill={m}>{[[7.5, 8], [22.5, 23]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M0-5.500C2.800-3 3-.500 0 1.500-3-.500-2.800-3 0-5.500Z" /><path d="M-4.500-1.500C-4 1-2 2-.500 2.200-1 .500-2.500-1-4.500-1.500ZM4.500-1.500C4 1 2 2 .500 2.200 1 .500 2.500-1 4.500-1.500Z" /><path d="M-.500 2h1v3.500h-1z" /></g>)}</g>,
    bandhani: <g fill="none" stroke={m} strokeWidth="1.300">{[[6, 6], [13, 3.5], [20, 6], [22.5, 13], [20, 20], [13, 22.5], [6, 20], [3.5, 13]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.400" />)}<circle cx="13" cy="13" r="2" fill={m} /></g>,
    leheriya: <g fill="none" strokeWidth="5"><path d="M-7 21 7 7 14 14 28 0M-7 35 0 28 7 21 14 28 35 7" stroke={m} opacity=".9" /><path d="M0 21 7 14 14 21 28 7" stroke={c.trim} strokeWidth="1.600" /></g>,
    patti: <g><path d="M0 0h7v22H0z" fill={m} opacity=".85" /><path d="M11 0h1.500v22H11zM17.500 0H19v22h-1.500z" fill={c.trim} /></g>,
    jaal: <g><path d="M20 0C30 8 30 12 20 20 10 12 10 8 20 0ZM0 20C10 28 10 32 0 40M40 20C30 28 30 32 40 40M20 20C30 28 40 32 40 20M20 20C10 28 0 32 0 20M0 20C0 8 10 12 20 20M40 20C40 8 30 12 20 20" fill="none" stroke={m} strokeWidth="1.300" /><path d="M20 5c3 3 3 6 0 9-3-3-3-6 0-9ZM0 25c3 3 3 6 0 9ZM40 25c-3 3-3 6 0 9Z" fill={m} /><circle cx="20" cy="30" r="2.200" fill={c.trim} /></g>,
  }
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform={`rotate(${tilt}) scale(${k})`}>
      <rect width={size} height={size} fill={c.hex} />{art[look.print]}
    </pattern>
  )
}

const DARK = '#1a0f3a'
type PartProps = { look: Look; uid: string }

/** Shine, sheerness and folds, by fabric. */
function Finish({ d, uid, fabric, folds }: { d: string; uid: string; fabric?: FabricId; folds?: string }) {
  return (
    <>
      {folds && <path d={folds} fill={DARK} opacity={fabric === 'georgette' ? 0.2 : fabric === 'organza' ? 0.1 : 0.15} clipPath={`url(#${uid}c)`} />}
      {fabric === 'silk' && <path d={d} fill={`url(#${uid}s)`} />}
      {fabric === 'mulmul' && <path d={d} fill={`url(#${uid}w)`} opacity=".5" />}
      {fabric === 'chanderi' && <path d={d} fill="#fff" opacity=".1" />}
    </>
  )
}
function Defs({ uid, d, look, tilt }: PartProps & { d: string; tilt?: number }) {
  return (
    <defs>
      <Cloth id={uid + 'p'} look={look} tilt={tilt} />
      <clipPath id={uid + 'c'}><path d={d} /></clipPath>
      <linearGradient id={uid + 's'} x1="0" x2="1" y1="0" y2=".25"><stop offset=".12" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#fff" stopOpacity=".34" /><stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset=".62" stopColor="#fff" stopOpacity=".22" /><stop offset=".78" stopColor={DARK} stopOpacity=".18" /></linearGradient>
      <pattern id={uid + 'w'} width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h4M1 0v4" stroke="#fff" strokeWidth=".6" opacity=".55" /></pattern>
    </defs>
  )
}
/** A border drawn along the edge and clipped to the garment. */
function Border({ d, uid, look, width }: { d: string; uid: string; look: Look; width: number }) {
  const c = colours[look.colour]
  return (
    <g fill="none" clipPath={`url(#${uid}c)`}>
      <path d={d} stroke={c.trim} strokeWidth={width * 2} /><path d={d} stroke={c.motif === c.trim ? '#fff' : c.motif} strokeWidth={width * 1.72} strokeDasharray="2.500 5" />
      <path d={d} stroke={c.trim} strokeWidth={width * 1.2} /><path d={d} stroke={c.hex} strokeWidth={width * 0.5} strokeDasharray="7 5" />
    </g>
  )
}
const sheer = (l: Look) => (l.fabric === 'organza' ? 0.78 : 1)

const LEHENGA = 'M164 236H236C258 330 322 480 350 586Q275 616 200 616 125 616 50 586C78 480 142 330 164 236Z'
export function Lehenga({ look, uid }: PartProps) {
  const folds = 'M176 236 96 606 118 612ZM188 236 160 616 182 617ZM200 236 208 617 226 617ZM214 236 256 614 276 611ZM226 236 304 606 322 600ZM170 236 62 594 74 598Z'
  return (
    <g opacity={sheer(look)}>
      <Defs uid={uid} d={LEHENGA} look={look} /><path d={LEHENGA} fill={`url(#${uid}p)`} />
      <Finish d={LEHENGA} uid={uid} fabric={look.fabric} folds={folds} /><Border d="M40 583Q125 616 200 616 275 616 360 583" uid={uid} look={look} width={34} />
      <path d="M162 224H238V240H162Z" fill={colours[look.colour].trim} />
      <path d="M176 240C172 262 168 270 170 286M180 240C182 262 178 272 182 294" stroke={colours[look.colour].trim} strokeWidth="2" fill="none" /><circle cx="170" cy="290" r="5" fill={colours[look.colour].motif} /><circle cx="182" cy="298" r="5" fill={colours[look.colour].motif} />
    </g>
  )
}
const SHARARA = 'M164 232H236C244 290 252 350 254 402 274 470 292 540 300 600Q256 616 208 606L200 330 192 606Q144 616 100 600C108 540 126 470 146 402 148 350 156 290 164 232Z'
export function Sharara({ look, uid }: PartProps) {
  return (
    <g opacity={sheer(look)}>
      <Defs uid={uid} d={SHARARA} look={look} /><path d={SHARARA} fill={`url(#${uid}p)`} />
      <Finish d={SHARARA} uid={uid} fabric={look.fabric} folds="M154 404 122 608 136 611ZM168 404 154 612 168 612ZM184 404 178 610 190 608ZM216 404 212 608 224 610ZM232 404 236 612 250 612ZM246 404 268 610 282 606Z" />
      <g clipPath={`url(#${uid}c)`} fill="none" stroke={colours[look.colour].trim}><path d="M140 404H262" strokeWidth="13" /><path d="M140 404H262" stroke={colours[look.colour].motif} strokeWidth="3" strokeDasharray="4 4" /></g>
      <Border d="M92 598Q144 616 196 607M204 607Q256 616 308 598" uid={uid} look={look} width={22} />
      <path d="M162 224H238V238H162Z" fill={colours[look.colour].trim} />
    </g>
  )
}
const BLOUSE = 'M160 108 184 98C186 124 192 140 200 142 208 140 214 124 216 98L240 108C256 122 266 142 274 170L247 182 239 162 237 214H163L161 162 153 182 126 170C134 142 144 122 160 108Z'
export function Blouse({ look, uid }: PartProps) {
  const t = colours[look.colour]
  return (
    <g opacity={look.fabric === 'organza' ? 0.9 : 1}>
      <Defs uid={uid} d={BLOUSE} look={look} /><path d={BLOUSE} fill={`url(#${uid}p)`} />
      <Finish d={BLOUSE} uid={uid} fabric={look.fabric} folds="M176 170C182 190 184 200 182 214H176C178 200 176 186 170 172ZM224 170C218 190 216 200 218 214H224C222 200 224 186 230 172ZM161 162 158 140 164 166ZM239 162 242 140 236 166Z" />
      <g fill="none" stroke={t.trim} strokeWidth="6" clipPath={`url(#${uid}c)`}><path d="M184 96C186 124 192 140 200 142 208 140 214 124 216 96M124 168 154 184M276 168 246 184M160 214H240" strokeWidth="10" /></g>
    </g>
  )
}
const KURTA = 'M160 108 184 98C187 116 193 130 200 134 207 130 213 116 216 98L240 108C258 126 272 160 284 214L258 224 240 168C240 220 262 330 270 446Q200 458 130 446C138 330 160 220 160 168L142 224 116 214C128 160 142 126 160 108Z'
export function Kurta({ look, uid }: PartProps) {
  const t = colours[look.colour]
  return (
    <g opacity={sheer(look)}>
      <Defs uid={uid} d={KURTA} look={look} /><path d={KURTA} fill={`url(#${uid}p)`} />
      <Finish d={KURTA} uid={uid} fabric={look.fabric} folds="M178 200 156 452 172 454ZM200 220 196 456 212 456ZM222 200 236 452 252 450ZM160 168 158 130 168 200ZM240 168 242 130 232 200Z" />
      <g clipPath={`url(#${uid}c)`} fill="none"><path d="M184 96C187 116 193 130 200 134 207 130 213 116 216 96M200 134V204" stroke={t.trim} strokeWidth="11" /><path d="M200 140V204" stroke={t.motif === t.trim ? '#fff' : t.motif} strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" /><path d="M112 210 146 226M288 210 254 226" stroke={t.trim} strokeWidth="18" /></g>
      <Border d="M120 444Q200 458 280 444" uid={uid} look={look} width={17} />
    </g>
  )
}
const DUPATTA = 'M212 98C226 92 244 96 252 108 262 190 268 330 276 478L226 484C224 350 222 220 212 98Z'
export function Dupatta({ look, uid }: PartProps) {
  const t = colours[look.colour]
  return (
    <g opacity={look.fabric === 'organza' ? 0.72 : look.fabric === 'georgette' ? 0.92 : 1}>
      <Defs uid={uid} d={DUPATTA} look={look} tilt={-3} /><path d={DUPATTA} fill={`url(#${uid}p)`} />
      <Finish d={DUPATTA} uid={uid} fabric={look.fabric} folds="M222 100 238 482 244 482ZM236 98 254 480 260 480Z" /><Border d="M220 484 282 478" uid={uid} look={look} width={24} />
      <path d="M212 98C222 220 224 350 226 484M252 108C262 190 268 330 276 478" stroke={t.trim} strokeWidth="4" fill="none" />
      <g stroke={t.trim} strokeWidth="2">{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${228 + i * 7.6} ${484 - i * 0.8}v14`} />)}</g>
    </g>
  )
}
const DRAPE = 'M162 226H238C252 330 266 480 272 602Q200 616 126 602C132 480 148 330 162 226Z'
const PALLU = 'M158 284C160 226 184 158 214 98 228 92 246 97 254 110 270 200 284 330 292 446L240 454C236 360 234 280 230 214 216 250 200 276 176 300Z'
export function Sari({ look, uid }: PartProps) {
  const t = colours[look.colour]
  return (
    <g opacity={look.fabric === 'organza' ? 0.86 : 1}>
      <Defs uid={uid} d={DRAPE} look={look} /><path d={DRAPE} fill={`url(#${uid}p)`} />
      <Finish d={DRAPE} uid={uid} fabric={look.fabric} folds="M186 240 172 608 180 609ZM196 240 188 610 196 610ZM206 240 206 610 214 610ZM216 240 224 609 232 608ZM168 240 142 604 150 606Z" /><Border d="M116 600Q200 616 282 600" uid={uid} look={look} width={24} />
      <Defs uid={uid + 'b'} d={PALLU} look={look} tilt={18} />
      <path d={PALLU} transform="translate(-5 5)" fill={DARK} opacity=".25" /><path d={PALLU} fill={`url(#${uid}bp)`} />
      <Finish d={PALLU} uid={uid + 'b'} fabric={look.fabric} folds="M218 98C196 160 176 220 168 290L174 294C184 226 204 164 226 96ZM234 97C220 140 212 180 204 254L212 246C220 186 230 140 242 98ZM244 200 262 450 268 450Z" />
      <Border d="M234 455 298 445" uid={uid + 'b'} look={look} width={52} />
      <path d="M158 284C160 226 184 158 214 98M230 214C234 280 236 360 240 454M254 110C270 200 284 330 292 446" stroke={t.trim} strokeWidth="6" fill="none" clipPath={`url(#${uid}bc)`} />
      <g stroke={t.trim} strokeWidth="2">{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${242 + i * 8} ${454 - i * 1.2}v13`} />)}</g>
    </g>
  )
}
export function Jewel({ shape, colour }: { shape: 'haar' | 'choker' | 'jhumka'; colour: ColourId }) {
  const m = colours[colour].hex, g = colour === 'gold' ? '#0f7a55' : '#25206B', r = '#C70F62', shine = colours[colour].motif
  if (shape === 'haar') return (
    <g><path d="M184 102C180 150 184 182 200 200 216 182 220 150 216 102" fill="none" stroke={m} strokeWidth="3" /><path d="M200 214C182 196 174 156 181 102M200 214C218 196 226 156 219 102" fill="none" stroke={m} strokeWidth="5.500" strokeDasharray=".1 7" strokeLinecap="round" />
      <circle cx="200" cy="216" r="14" fill={m} /><circle cx="200" cy="216" r="9.500" fill="none" stroke={shine} strokeWidth="3" strokeDasharray="3 3" /><circle cx="200" cy="216" r="6" fill={r} /><path d="M200 230c4 5 4 9 0 13-4-4-4-8 0-13Z" fill={g} /></g>
  )
  if (shape === 'choker') return (
    <g><path d="M183 86C188 100 212 100 217 86L218 95C212 110 188 110 182 95Z" fill={m} />{[186, 193, 200, 207, 214].map((x, i) => <g key={x}><circle cx={x} cy={[95, 99, 100.5, 99, 95][i]} r="2.900" fill={i % 2 ? g : r} stroke={shine} strokeWidth=".9" /><circle cx={x} cy={[104, 109, 111, 109, 104][i]} r="1.900" fill={m} /></g>)}</g>
  )
  return <g>{[171, 229].map((x) => <g key={x}><circle cx={x} cy="58" r="4.500" fill={m} /><circle cx={x} cy="58" r="2.200" fill={r} /><path d={`M${x - 9} 76C${x - 8} 66 ${x - 4} 63 ${x} 63S${x + 8} 66 ${x + 9} 76Z`} fill={m} /><path d={`M${x - 9} 76H${x + 9}`} stroke={shine} strokeWidth="1.800" />{[-7, -3.5, 0, 3.5, 7].map((d) => <circle key={d} cx={x + d} cy="80" r="1.700" fill={d ? m : g} />)}</g>)}</g>
}
/** A tailor's dress form. */
export const Form = () => (
  <g className="form"><path d="M196 610h8v16h-8zM160 626h80v7h-80z" /><path d="M187 44C187 30 213 30 213 44L214 84C216 96 236 100 244 110 250 132 240 158 238 178 236 200 236 210 240 232 248 262 250 280 248 300H152C150 280 152 262 160 232 164 210 164 200 162 178 160 158 150 132 156 110 164 100 184 96 186 84Z" /><path d="M187 44h26" stroke="#fff" strokeWidth="2" opacity=".6" /></g>
)

const views: Record<Kind, string> = { lehenga: '30 206 340 430', sharara: '70 206 260 430', sari: '90 70 230 560', blouse: '112 78 176 156', kurta: '96 82 208 390', dupatta: '176 80 128 432', jewellery: '152 78 96 172' }
export function Garment({ kind, look, shape, label }: { kind: Kind; look: Look; shape?: 'haar' | 'choker' | 'jhumka'; label: string }) {
  const uid = 'g' + useId().replace(/\W/g, '')
  const view = shape === 'jhumka' ? '150 40 100 52' : shape === 'choker' ? '172 76 56 44' : views[kind]
  return (
    <svg className="garment" viewBox={view} role="img" aria-label={label}>
      {kind === 'lehenga' && <Lehenga look={look} uid={uid} />}{kind === 'sharara' && <Sharara look={look} uid={uid} />}{kind === 'sari' && <><Form /><Blouse look={{ ...look, print: 'plain' }} uid={uid + 'x'} /><Sari look={look} uid={uid} /></>}
      {kind === 'blouse' && <Blouse look={look} uid={uid} />}{kind === 'kurta' && <Kurta look={look} uid={uid} />}{kind === 'dupatta' && <Dupatta look={look} uid={uid} />}{kind === 'jewellery' && <Jewel shape={shape!} colour={look.colour} />}
    </svg>
  )
}
/** A square of cloth, for swatches. */
export function Swatch({ look }: { look: Look }) {
  const uid = 's' + useId().replace(/\W/g, ''), d = 'M0 0H60V60H0Z'
  return <svg viewBox="0 0 60 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Defs uid={uid} d={d} look={look} /><path d={d} fill={`url(#${uid}p)`} opacity={look.fabric === 'organza' ? 0.7 : 1} /><Finish d={d} uid={uid} fabric={look.fabric} /></svg>
}
