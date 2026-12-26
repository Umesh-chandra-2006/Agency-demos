import { memo } from 'react'
import { seeded } from '@shared/hooks'
import type { Dish } from './data'

/** Food seen from above, drawn in a box from -50 to 50. */
const blob = (rand: () => number, r: number, wob = 0.12, n = 11) => {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const q = r * (1 - wob + rand() * wob * 2)
    return [Math.cos(a) * q, Math.sin(a) * q]
  })
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const f = (p: number[]) => p.map((v) => v.toFixed(1)).join(' ')
  let d = 'M' + f(mid(pts[n - 1], pts[0]))
  pts.forEach((p, i) => (d += `Q${f(p)} ${f(mid(p, pts[(i + 1) % n]))}`))
  return d + 'Z'
}

export const DishArt = memo(function DishArt({ dish }: { dish: Dish }) {
  const rand = seeded(dish.id)
  const a = dish.art
  const spot = (max: number) => {
    const t = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * max
    return { x: Math.cos(t) * r, y: Math.sin(t) * r }
  }
  const n1 = (v: number) => Number(v.toFixed(1))
  const grains = (count: number, max: number, colors: string[], len = 5, w = 2.4) =>
    Array.from({ length: count }, (_, i) => {
      const p = spot(max)
      const t = rand() * Math.PI
      return <path key={i} d={`M${n1(p.x)} ${n1(p.y)}l${n1(Math.cos(t) * len)} ${n1(Math.sin(t) * len)}`} stroke={colors[i % colors.length]} strokeWidth={w} strokeLinecap="round" />
    })
  const dots = (count: number, max: number, colors: string[], lo: number, hi: number) =>
    Array.from({ length: count }, (_, i) => {
      const p = spot(max)
      return <circle key={'d' + i} cx={n1(p.x)} cy={n1(p.y)} r={n1(lo + rand() * (hi - lo))} fill={colors[i % colors.length]} />
    })
  const shade = <ellipse cx="3" cy="6" rx="46" ry="44" fill="#062B17" opacity=".28" />

  if (a.t === 'rice')
    return (
      <g>
        <path d={blob(rand, 47, 0.07, 14)} fill="#062B17" opacity=".28" transform="translate(3 6)" />
        <path d={blob(rand, 46, 0.07, 14)} fill={a.c} />
        <path d={blob(rand, 31, 0.1)} fill="#fff" opacity=".5" transform="translate(-5 -7)" />
        {grains(46, 40, ['#fff', a.bits?.[0] ?? '#eee', '#fff'], 5, 2.2)}
        {a.bits && a.bits.length > 2 && dots(9, 30, a.bits.slice(1), 2, 3.6)}
      </g>
    )
  if (a.t === 'bowl')
    return (
      <g>
        {shade}
        <circle r="46" fill="#F3F6F7" /><circle r="46" fill="none" stroke="#98A4A9" strokeWidth="1.5" />
        <circle r="39.5" fill="#8E9BA1" /><circle r="38" fill={a.c} />
        <path d="M-34 -10A36 36 0 0 1 -8 -34" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".35" />
        {a.chunk && [0, 1, 2].map((i) => <path key={i} d={blob(rand, 11, 0.2, 7)} fill={a.chunk} transform={`translate(${[-12, 14, 0][i]} ${[-6, -9, 14][i]})`} />)}
        {dots(12, 30, a.bits, 1.8, 4.6)}
        {grains(4, 24, ['#2E6B2F'], 8, 3)}
        <path d="M-39 -24A46 46 0 0 1 -20 -41" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  if (a.t === 'heap')
    return (
      <g>
        <path d={blob(rand, 38, 0.16)} fill="#062B17" opacity=".28" transform="translate(3 6)" />
        <path d={blob(rand, 38, 0.16)} fill={a.c[0]} />
        {Array.from({ length: 22 }, (_, i) => {
          const p = spot(27)
          return <path key={i} d={blob(rand, 5 + rand() * 4, 0.25, 6)} fill={a.c[i % a.c.length]} transform={`translate(${n1(p.x)} ${n1(p.y)})`} />
        })}
        {a.bits && grains(9, 28, a.bits, 6, 2.6)}
      </g>
    )
  if (a.t === 'disc')
    return (
      <g>
        {[1, 0].map((i) => (
          <g key={i} transform={`translate(${i * 9} ${i * -8})`}>
            <circle cx="3" cy="5" r={a.lace ? 41 : 36} fill="#062B17" opacity=".25" />
            <circle r={a.lace ? 41 : 36} fill={a.c} />
            {a.lace ? (
              <><circle r="36" fill="none" stroke="#D9A45B" strokeWidth="6" strokeDasharray="2 5" opacity=".6" /><circle r="22" fill="#fff" /></>
            ) : (
              <>{Array.from({ length: 11 }, (_, k) => { const p = spot(27); return <circle key={k} cx={n1(p.x)} cy={n1(p.y)} r={n1(3 + rand() * 4.5)} fill="#FBE4A8" stroke="#D9A03E" strokeWidth="1" /> })}</>
            )}
          </g>
        ))}
      </g>
    )
  if (a.t === 'swirl')
    return (
      <g>
        {[1, 0].map((i) => (
          <g key={i} transform={`translate(${i * 12 - 4} ${i * -11 + 4})`}>
            <circle cx="3" cy="5" r="38" fill="#062B17" opacity=".25" /><circle r="38" fill="#EBC27A" />
            <circle r="37" fill="none" stroke="#C98F42" strokeWidth="2" /><path d="M0 0A5 5 0 0 1 9 4A11 11 0 0 1 -11 8A16 16 0 0 1 9 -14A22 22 0 0 1 14 19A28 28 0 0 1 -27 6A30 30 0 0 1 8 -29" fill="none" stroke="#B87A2C" strokeWidth="3" strokeLinecap="round" />
            {dots(6, 28, ['#A7651E'], 2, 4)}
          </g>
        ))}
      </g>
    )
  if (a.t === 'puttu')
    return (
      <g transform="rotate(-24)">
        <rect x="-42" y="-14" width="90" height="36" rx="13" fill="#062B17" opacity=".28" />
        <rect x="-46" y="-19" width="92" height="36" rx="14" fill="#FBF4E8" />
        {[-28, 0, 28].map((x) => <rect key={x} x={x - 3.5} y="-19" width="7" height="36" fill="#fff" stroke="#D9CBB4" strokeWidth="1" />)}
        <path d="M-36 -13h70" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={n1(-40 + rand() * 80)} cy={n1(-13 + rand() * 26)} r="1.3" fill="#D3BE9C" />)}
      </g>
    )
  if (a.t === 'chips')
    return (
      <g>
        {Array.from({ length: 13 }, (_, i) => {
          const p = spot(27)
          return (
            <g key={i} transform={`translate(${n1(p.x)} ${n1(p.y)}) rotate(${Math.round(rand() * 180)})`}>
              <ellipse cx="1.5" cy="2.5" rx="12" ry="9.5" fill="#062B17" opacity=".2" /><ellipse rx="12" ry="9.5" fill="#F9C62E" /><ellipse rx="7" ry="5" fill="#FFE07A" /><path d="M-3 0h6" stroke="#D08F12" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          )
        })}
      </g>
    )
  if (a.t === 'fish')
    return (
      <g transform="rotate(-14)">
        <path d="M-42 4C-28 -20 8 -22 26 -2l20 -15c-4 12 -4 22 0 34L26 8C8 28 -28 26 -42 4Z" fill="#062B17" opacity=".28" transform="translate(3 6)" />
        <path d="M-46 0C-30 -24 6 -26 26 -4l20 -15c-4 12 -4 24 0 36L26 6C6 26 -30 24 -46 0Z" fill="#9A3410" />
        <path d="M-24 -13c4 8 4 18 0 26M-9 -17c5 10 5 24 0 34M7 -14c4 9 4 19 0 28" fill="none" stroke="#5E1A05" strokeWidth="3" strokeLinecap="round" />
        <circle cx="-35" cy="-3" r="2.8" fill="#fff" /><circle cx="-35" cy="-3" r="1.3" fill="#2B120C" />
        {dots(10, 20, ['#D9701F', '#6E2509'], 1.2, 2.4)}
        <circle cx="30" cy="26" r="10" fill="#E9F0A0" stroke="#7FA22B" strokeWidth="3" />
      </g>
    )
  if (a.t === 'dab')
    return (
      <g>
        <path d={blob(rand, 27, 0.2)} fill="#062B17" opacity=".28" transform="translate(2 4)" />
        <path d={blob(rand, 27, 0.2)} fill={a.c} />
        {dots(11, 18, a.bits, 2.2, 5)}
        <path d="M-13 -11q7 -7 15 -5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      </g>
    )
  return (
    <g>
      <circle cx="4" cy="7" r="36" fill="#2B120C" opacity=".22" />
      <circle r="36" fill="#EEF3F4" /><circle r="36" fill="none" stroke="#A5B0B4" strokeWidth="1.5" /><circle r="30" fill={a.c} />
      {dots(6, 22, ['#fff'], 1, 2.4)}
      <path d="M-26 -12A29 29 0 0 1 -10 -27" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      {grains(2, 14, ['#3E7A35'], 8, 3.4)}
    </g>
  )
})

export const DishPic = ({ dish, className = '' }: { dish: Dish; className?: string }) => (
  <svg viewBox="-56 -56 112 112" className={className} aria-hidden="true"><DishArt dish={dish} /></svg>
)
