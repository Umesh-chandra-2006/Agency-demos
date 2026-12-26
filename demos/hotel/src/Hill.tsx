import { memo } from 'react'
import type { ReactNode } from 'react'
import { seeded } from '@shared/hooks'
import { paths } from './stops'

type RGB = [number, number, number]
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB
const mix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
/** The light on the hill at each stop: grass, stone wall, wall top, path, leaves, shade. */
const light = [
  { grass: '#A3B3AC', wall: '#77868B', cap: '#8E9C9F', path: '#D3D5D2', leaf: '#54716A', shade: '#46605D', roof: '#4E5B66', plaster: '#D9DBDB', wood: '#6E6460' },
  { grass: '#B3C48C', wall: '#8A8B7D', cap: '#A5A693', path: '#EBE3CC', leaf: '#5E8A54', shade: '#4A7048', roof: '#55636F', plaster: '#F0EADB', wood: '#8A6A4E' },
  { grass: '#C3CB79', wall: '#9A8B73', cap: '#B7A889', path: '#F6EBCB', leaf: '#6E9147', shade: '#55763C', roof: '#56626C', plaster: '#FBF3E0', wood: '#94683F' },
  { grass: '#B48F6C', wall: '#7A5766', cap: '#96707A', path: '#F0CDA0', leaf: '#6B6355', shade: '#53474C', roof: '#4A4258', plaster: '#EBC9A6', wood: '#7E4C3E' },
  { grass: '#4A4C6E', wall: '#33315A', cap: '#454471', path: '#8F8BA8', leaf: '#2F3557', shade: '#262A49', roof: '#24223F', plaster: '#77749A', wood: '#3E3454' },
]
type Tone = keyof (typeof light)[0]
/** t runs from 0 at the gate to 5 at the very top. */
const tone = (k: Tone, t: number) => { const x = Math.max(0, Math.min(3.999, t - 0.5)), i = Math.floor(x); return mix(light[i][k], light[i + 1][k], x - i) }

const N = 8, H = 1000 / N
/** One terrace edge. n counts up the whole hill, so neighbouring pictures agree. */
function edge(n: number) {
  const r = seeded('terrace' + n), a = [0, 1, 2, 3].map(() => (r() - 0.5) * 46)
  return (x: number) => { const u = (x / 1440) * 3, i = Math.min(2, Math.floor(u)), f = u - i, s = f * f * (3 - 2 * f); return a[i] + (a[i + 1] - a[i]) * s }
}
const line = (f: (x: number) => number, y: number, back = false) => { const xs = [0, 180, 360, 540, 720, 900, 1080, 1260, 1440]; if (back) xs.reverse(); return xs.map((x) => `${x} ${(y + f(x)).toFixed(0)}`).join('L') }

const Tree = ({ x, y, s = 1, t, fruit, bloom }: { x: number; y: number; s?: number; t: number; fruit?: boolean; bloom?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="6" cy="2" rx="34" ry="7" fill={tone('shade', t)} opacity=".35" /><path d="M-4 2C-2-16-6-30-10-40H-3L0-28 6-42H12C6-28 4-14 6 2Z" fill={tone('wood', t)} />
    <path d="M-40-58C-46-82-26-98-8-94 2-110 32-106 36-86 52-78 50-52 32-48 22-34-4-34-12-42-26-36-40-44-40-58Z" fill={bloom ? mix('#A81F39', tone('shade', t), t > 3.4 ? 0.45 : 0.08) : tone('leaf', t)} />
    <path d="M-40-58C-30-46-10-50 2-56 16-46 38-54 40-72 50-62 46-50 32-48 22-34-4-34-12-42-26-36-40-44-40-58Z" fill={bloom ? '#6E1530' : tone('shade', t)} opacity=".6" />
    {fruit && <g fill="#C8313F">{[[-24, -70], [-6, -80], [14, -88], [26, -66], [6, -58], [-16, -52]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="3.800" />)}</g>}
  </g>
)
const Cedar = ({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-5 0H5V-40H-5Z" fill={tone('wood', t)} /><path d="M0-250C10-214 24-200 34-190 24-188 20-188 14-190 26-160 42-148 54-140 42-136 30-138 22-142 36-108 56-96 70-88 52-80 36-86 26-90 40-58 62-46 80-36 40-16-40-16-80-36-62-46-40-58-26-90-36-86-52-80-70-88-56-96-36-108-22-142-30-138-42-136-54-140-42-148-26-160-14-190-20-188-24-188-34-190-24-200-10-214 0-250Z" fill={tone('shade', t)} /><path d="M0-250C10-214 24-200 34-190 24-188 20-188 14-190 26-160 42-148 54-140 42-136 30-138 22-142 36-108 56-96 70-88 52-80 36-86 26-90 40-58 62-46 80-36 60-26 30-24 8-24 14-90 8-170 0-250Z" fill={tone('leaf', t)} opacity=".55" /></g>
)
/** A stone and cedar hill house, with a slate roof. */
function House({ x, y, w, t, lit, wide, balcony, children }: { x: number; y: number; w: number; t: number; lit?: boolean; wide?: number; balcony?: boolean; children?: ReactNode }) {
  const h = 112, glass = lit ? '#FFD98A' : mix('#5B6F80', tone('roof', t), 0.3), n = wide ?? 3
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-10 2H${w + 14}L${w + 40} 12H-14Z`} fill={tone('shade', t)} opacity=".35" />
      <path d={`M0 ${-h}H${w}V0H0Z`} fill={tone('plaster', t)} />
      <g fill={tone('wood', t)}><path d={`M0-42H${w}V-35H0ZM0-78H${w}V-72H0ZM0 ${-h}H${w}V${-h + 8}H0Z`} opacity=".85" /><path d={`M0 ${-h}H9V0H0ZM${w - 9} ${-h}H${w}V0H${w - 9}Z`} /></g>
      <path d={`M0-35H${w}V0H0Z`} fill={tone('wall', t)} /><g fill={tone('cap', t)}>{Array.from({ length: Math.floor(w / 26) }, (_, i) => <path key={i} d={`M${10 + i * 26} ${-29 + (i % 2) * 13}h16v7h-16z`} />)}</g>
      {Array.from({ length: n }, (_, i) => { const px = (w / n) * (i + 0.5); return i === Math.floor(n / 2) ? <g key={i}><path d={`M${px - 15}-70h30V0h-30z`} fill={tone('wood', t)} /><path d={`M${px - 11}-66h22v26h-22z`} fill={glass} /></g> : <g key={i}><path d={`M${px - 20}-72h40v34h-40z`} fill={tone('wood', t)} /><path d={`M${px - 16}-68h14.500v26h-14.500zM${px + 1.500}-68h14.500v26h-14.500z`} fill={glass} /></g> })}
      {balcony && <g><path d={`M-14-34H${w + 14}V-28H-14Z`} fill={tone('wood', t)} />{Array.from({ length: Math.floor((w + 20) / 13) }, (_, i) => <path key={i} d={`M${-10 + i * 13}-52h3v20h-3z`} fill={tone('wood', t)} />)}<path d={`M-14-55H${w + 14}V-50H-14Z`} fill={tone('wood', t)} /></g>}
      <path d={`M-26 ${-h + 4}L26 ${-h - 52}H${w - 26}L${w + 26} ${-h + 4}Z`} fill={tone('roof', t)} /><path d={`M-26 ${-h + 4}H${w + 26}V${-h + 11}H-26Z`} fill={mix(tone('roof', t), '#000000', 0.25)} />
      <g stroke={mix(tone('roof', t), '#ffffff', 0.16)} strokeWidth="2">{[14, 28, 42].map((d) => <path key={d} d={`M${-26 + d * 0.93} ${-h + 4 - d}H${w + 26 - d * 0.93}`} strokeDasharray="17 5" strokeDashoffset={d} />)}</g>
      {children}
    </g>
  )
}

function Scene({ i }: { i: number }) {
  const at = (y: number) => i + 1 - y / 1000
  if (i === 0) return <>
    <Cedar x={120} y={560} s={1.25} t={0.5} /><Cedar x={250} y={680} s={1.55} t={0.35} /><Cedar x={1330} y={470} s={1.3} t={0.6} /><Cedar x={1230} y={660} s={1.7} t={0.4} /><Cedar x={1390} y={880} s={2} t={0.15} />
    <g transform="translate(780 800)"><ellipse cx="120" cy="6" rx="170" ry="14" fill={tone('shade', 0.3)} opacity=".35" />
      {[0, 200].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M0 4 5-150H45L50 4Z" fill={tone('wall', 0.3)} />{[0, 1, 2, 3, 4, 5].map((r) => <path key={r} d={`M${8 + (r % 2) * 6} ${-18 - r * 23}h15v12h-15zM${27 + (r % 2) * 3} ${-18 - r * 23}h11v12h-11z`} fill={tone('cap', 0.3)} />)}<path d="M-6-150H56V-162H-6Z" fill={tone('roof', 0.3)} /></g>)}
      <path d="M-30-172H280V-160H-30Z" fill={tone('wood', 0.3)} /><path d="M-44-176 125-214 294-176V-168H-44Z" fill={tone('roof', 0.3)} /><path d="M125-160v16" stroke="#34404C" strokeWidth="3" /><path d="M113-128C113-140 118-146 125-146S137-140 137-128L141-122H109Z" fill="#D9A93F" /><circle cx="125" cy="-119" r="4" fill="#34404C" />
    </g>
    <Tree x={1090} y={300} s={1.2} t={0.7} bloom /><Tree x={420} y={420} s={1.1} t={0.6} bloom /><Tree x={150} y={900} s={1.5} t={0.1} bloom />
  </>
  if (i === 1) return <>
    {[[150, 300, 1.1], [300, 250, 1], [800, 290, 1.1], [960, 330, 1.15], [1130, 270, 1.05], [1290, 330, 1.2], [180, 560, 1.35], [860, 540, 1.3], [1030, 580, 1.35], [1220, 540, 1.3], [1370, 600, 1.4], [240, 830, 1.6], [700, 880, 1.6], [480, 910, 1.6], [1320, 870, 1.7]].map(([x, y, s]) => <Tree key={x} x={x} y={y} s={s} t={at(y)} fruit />)}
    <g transform="translate(300 600) scale(1.200)"><path d="M0 0 26-108M20 0 46-108" stroke="#8A6A4E" strokeWidth="5" /><path d="M4-16h20M8-34h20M12-52h20M17-70h20M21-88h20" stroke="#8A6A4E" strokeWidth="4" /></g>
    <g transform="translate(760 800)"><path d="M-30-24H30L22 4H-22Z" fill="#B98A4E" /><path d="M-29-18H29M-27-10H27M-24-2H24" stroke="#8A6A4E" strokeWidth="2.500" /><g fill="#C8313F"><circle cx="-18" cy="-28" r="8" /><circle cx="-4" cy="-31" r="8" /><circle cx="11" cy="-29" r="8" /><circle cx="22" cy="-26" r="6" /></g><path d="M-26-26C-24-62 24-62 26-26" fill="none" stroke="#8A6A4E" strokeWidth="4" /></g>
  </>
  if (i === 2) return <>
    <Cedar x={90} y={420} s={1.1} t={2.6} /><Tree x={1330} y={380} s={1.3} t={2.6} bloom /><Tree x={230} y={300} s={1.1} t={2.7} /><Tree x={560} y={260} s={1} t={2.8} bloom />
    <House x={620} y={610} w={360} t={2.45} wide={5}>
      <path d="M262-190h34v46h-34z" fill={tone('wall', 2.4)} /><path d="M256-196h46v9h-46z" fill={tone('roof', 2.4)} />
      <path className="smoke" d="M278-204C262-232 300-250 282-284 268-312 304-330 290-366" fill="none" stroke="#fff" strokeWidth="17" strokeLinecap="round" opacity=".5" />
      <g transform="translate(22 -92)" fill="#C2272D">{[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${k * 7} 0c5 9 4 19-1 27-5-8-5-18 1-27Z`} />)}</g><g transform="translate(300 -92)" fill="#E9B53A">{[0, 1, 2, 3].map((k) => <path key={k} d={`M${k * 10} 0c6 8 6 18 0 26-6-8-6-18 0-26Z`} />)}</g>
    </House>
    <g transform="translate(790 880)"><path d="M0-34H230L244-26H-14Z" fill="#B07F4B" /><path d="M4-26h8V8H4zM218-26h8V8h-8zM-22-8H252V0H-22zM-14 0h7v14h-7zM237 0h7v14h-7z" fill="#7F5733" />{[24, 74, 124, 174].map((x) => <g key={x}><ellipse cx={x} cy="-36" rx="15" ry="4.500" fill="#E8EAEC" /><path d={`M${x - 7}-39c2-6 12-6 14 0z`} fill="#C97A2B" /></g>)}</g>
    {[[300, 830], [420, 880], [560, 830], [160, 780]].map(([x, y]) => <g key={x} fill="#6E9147">{[0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${x + k * 30} ${y + (k % 2) * 8})`}><circle r="11" /><circle cx="-2" cy="-2" r="6" fill="#A9C46B" /></g>)}</g>)}
  </>
  if (i === 3) return <>
    <Cedar x={1370} y={400} s={1.4} t={3.6} /><Cedar x={1130} y={330} s={1} t={3.7} /><Tree x={830} y={290} s={1.1} t={3.7} bloom /><Tree x={1250} y={620} s={1.4} t={3.4} bloom />
    <House x={120} y={330} w={210} t={3.6} lit balcony /><House x={110} y={620} w={250} t={3.35} lit balcony /><House x={780} y={860} w={290} t={3.1} lit balcony />
    {[[430, 720], [640, 800], [560, 420], [1040, 880]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><circle cy="-34" r="26" fill="#FFD98A" opacity=".28" /><path d="M-2 0h4v-30h-4z" fill="#4A4258" /><path d="M-7-44H7L5-28H-5Z" fill="#FFD98A" /><path d="M-9-46H9V-43H-9Z" fill="#4A4258" /></g>)}
  </>
  return <>
    <Cedar x={110} y={800} s={1.5} t={4.2} /><Cedar x={250} y={740} s={1.1} t={4.3} /><Cedar x={1340} y={790} s={1.6} t={4.2} /><Cedar x={1200} y={730} s={1.1} t={4.3} />
    <g transform="translate(940 760)"><circle r="230" cy="-30" fill="url(#glow)" /><path d="M-46 4 40-16 46-6-40 14ZM-40-16 46 4 40 14-46-6Z" fill="#3E2A33" /><path className="flame" d="M0-78C22-54 34-38 26-16 20 0-20 0-26-16-32-32-16-40-12-56-4-50-2-46-2-42 6-50 4-64 0-78Z" fill="#F28A35" /><path className="flame" d="M2-48C12-34 16-24 12-12 8-2-8-2-12-12-14-22-4-28 2-48Z" fill="#FFE08A" /></g>
    {[[770, 800], [1040, 812]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`} fill="#5B4152"><path d="M-54-22H54V-13H-54ZM-44-13h8V4h-8zM36-13h8V4h-8z" /><path d="M-30-27C-26-36 12-36 20-22H-34Z" fill="#A81F39" /></g>)}
  </>
}
function Sky() {
  const r = seeded('stars over kumaon')
  return (
    <g>
      <defs><linearGradient id="nightsky" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#171430" /><stop offset=".6" stopColor="#352C56" /><stop offset="1" stopColor="#6E4C72" /></linearGradient><radialGradient id="milky"><stop stopColor="#d9d0ff" stopOpacity=".42" /><stop offset=".5" stopColor="#bdb2f0" stopOpacity=".2" /><stop offset="1" stopColor="#bdb2f0" stopOpacity="0" /></radialGradient><radialGradient id="glow"><stop stopColor="#FFB25A" stopOpacity=".6" /><stop offset=".5" stopColor="#FF9A4A" stopOpacity=".2" /><stop offset="1" stopColor="#FF9A4A" stopOpacity="0" /></radialGradient></defs>
      <path d="M0 0H1440V720H0Z" fill="url(#nightsky)" /><ellipse cx="800" cy="210" rx="720" ry="120" transform="rotate(24 800 210)" fill="url(#milky)" /><ellipse cx="820" cy="230" rx="460" ry="42" transform="rotate(24 820 230)" fill="url(#milky)" />
      <g fill="#fff">{Array.from({ length: 170 }, (_, i) => { const y = r() * 520, big = r(); return <circle key={i} cx={(r() * 1440).toFixed(0)} cy={y.toFixed(0)} r={big > 0.94 ? 2.6 : big > 0.7 ? 1.7 : 1} opacity={(0.45 + r() * 0.55).toFixed(2)} /> })}</g>
      <path d="M0 560 90 500 170 530 260 430 330 480 410 380 470 440 560 350 640 430 700 400 800 300 880 390 950 360 1040 440 1130 370 1210 450 1300 410 1440 500V760H0Z" fill="#8B82AE" />
      <path d="M260 430 330 480 306 484 286 470 270 490 240 452ZM410 380 470 440 444 444 420 424 400 452 376 420ZM560 350 640 430 606 428 580 400 556 432 528 384ZM800 300 880 390 844 388 818 356 790 396 756 352ZM1130 370 1210 450 1170 446 1144 414 1118 442 1094 402Z" fill="#E4E5EA" opacity=".85" />
      <path d="M0 640C160 590 300 620 460 590 680 550 860 610 1040 580 1220 560 1340 590 1440 570V800H0Z" fill="#4C4470" />
    </g>
  )
}

/** One picture of the hill. i is 0 at the gate and 4 on the ridge. */
export const Slab = memo(function Slab({ i }: { i: number }) {
  const first = i === 4 ? 5 : -1
  const rows = Array.from({ length: N + 1 - first }, (_, k) => first + k)
  const r = seeded('field' + i)
  return (
    <svg className="slab" viewBox="0 0 1440 1000" preserveAspectRatio="none" aria-hidden="true">
      {i === 4 && <Sky />}
      {rows.map((k) => {
        const n = (i + 1) * N - k, f = edge(n), y = k * H, t = i + 1 - (y + 60) / 1000, w = 36
        return (
          <g key={k}>
            <path d={`M${line(f, y)}V${y + H + 60}H0Z`} fill={mix(tone('grass', t), '#ffffff', n % 3 === 0 ? 0.09 : 0)} />
            <path d={`M${line(f, y - w)}L${line(f, y, true)}Z`} fill={tone('wall', t + 0.04)} opacity={k === first && i === 4 ? 0 : 1} />
            <path d={`M${line(f, y - w + 3)}`} stroke={tone('cap', t)} strokeWidth="7" fill="none" opacity={k === first && i === 4 ? 0 : 1} />
            <path d={`M${line(f, y - 12)}`} stroke={tone('cap', t)} strokeWidth="6" strokeDasharray="22 14 12 18 30 12" strokeDashoffset={n * 17} fill="none" opacity={k === first && i === 4 ? 0 : 0.7} />
            <g fill={i === 2 && k % 2 ? '#F0D13C' : mix(tone('leaf', t), tone('grass', t), 0.35)}>{Array.from({ length: 20 }, (_, q) => { const x = 20 + r() * 1400, yy = y + 14 + r() * 56; return <path key={q} d={`M${x.toFixed(0)} ${(yy + f(x)).toFixed(0)}l-3-10 3 4 2-7 1 7 4-4-3 10z`} /> })}</g>
          </g>
        )
      })}
      <path d={paths[i]} fill="none" stroke={tone('wall', i + 0.5)} strokeWidth="44" strokeLinecap="butt" opacity=".35" transform="translate(0 6)" />
      <path className="path" d={paths[i]} fill="none" stroke={`url(#way${i})`} strokeWidth="36" />
      <path d={paths[i]} fill="none" stroke={tone('wall', i + 0.5)} strokeWidth="36" strokeDasharray="3 21" opacity=".38" />
      <defs><linearGradient id={`way${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="1000" y2="0">{[0, 0.5, 1].map((o) => <stop key={o} offset={o} stopColor={tone('path', i + o)} />)}</linearGradient></defs>
      <Scene i={i} />
    </svg>
  )
})

/** Bhutu, who walks ahead. --step swings the legs. */
export const Dog = () => (
  <svg viewBox="-46 -58 96 64" className="dog-art" aria-hidden="true">
    <g fill="#2B2A30"><path className="leg a" d="M-22-22h8L-15 2h-7z" /><path className="leg b" d="M16-22h8L22 2h-7z" /></g>
    <path d="M-28-34C-40-36-46-46-38-54-32-50-34-44-24-40Z" fill="#3D3B43" />
    <path d="M-28-36C-10-44 8-42 22-40 30-34 30-22 24-16 8-10-14-12-26-16-32-22-32-30-28-36Z" fill="#3D3B43" />
    <path d="M14-42C18-56 30-58 38-52L48-46C50-40 44-36 36-36 32-28 24-26 18-28Z" fill="#3D3B43" /><path d="M22-54 20-42 30-48Z" fill="#2B2A30" /><circle cx="34" cy="-48" r="1.700" fill="#fff" /><circle cx="48" cy="-44" r="2.400" fill="#15141a" />
    <path d="M14-34C20-28 26-28 32-34L30-28C26-24 18-26 14-28Z" fill="#A81F39" /><path d="M8-20C16-14 22-16 24-20 24-26 16-26 8-20Z" fill="#E4E5EA" />
    <g fill="#3D3B43"><path className="leg b" d="M-28-22h9L-20 2h-8z" /><path className="leg a" d="M10-22h9L18 2h-8z" /></g>
  </svg>
)
