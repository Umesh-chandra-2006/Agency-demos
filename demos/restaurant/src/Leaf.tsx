import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties, Ref } from 'react'
import { dishById } from './data'
import type { Kind, Line } from './data'
import { DishPic } from './DishArt'
import { useOrder } from './store'

/* Places on the leaf, as [x%, y%] with the tip on the left. Pickles sit near the
   tip, side dishes along the top, rice and curries along the bottom. */
const places: Record<Kind, [number, number][]> = {
  dab: [[14.5, 37], [21.5, 28], [28.5, 23]],
  side: [[37, 24], [47, 22], [57, 21], [67, 21], [77, 22]],
  sweet: [[87, 24], [95, 27]],
  crisp: [[24.5, 68], [12.5, 59]],
  main: [[38.5, 72], [54, 73]],
  curry: [[67.5, 71], [78.5, 73], [89.5, 71]],
  drink: [[4.5, 14], [4.5, 87]],
}
/** Width of each kind as a share of the leaf: [wide layout, tall layout]. */
const sizes: Record<Kind, [number, number]> = { main: [15, 38], curry: [10.6, 27], side: [9.6, 23], dab: [7, 17], crisp: [10, 25], sweet: [9, 22], drink: [7.6, 18] }

export function seat(lines: Line[]) {
  const used = new Set<string>()
  const take = (k: Kind) => places[k].find((p) => !used.has(p.join()))
  const on: { line: Line; at: [number, number]; size: [number, number] }[] = []
  const rest: Line[] = []
  for (const line of lines) {
    const kind = dishById(line.dish)!.kind
    let at = take(kind)
    let size = sizes[kind]
    if (!at) {
      const spare = (['side', 'curry', 'crisp', 'sweet', 'dab'] as Kind[]).find((k) => take(k))
      if (spare) { at = take(spare)!; size = [Math.min(size[0], sizes[spare][0]), Math.min(size[1], sizes[spare][1])] }
    }
    if (at) { used.add(at.join()); on.push({ line, at, size }) } else rest.push(line)
  }
  return { on, rest }
}

const outline = 'M14 246C120 64 420 18 760 20L1152 34C1178 36 1188 52 1188 84V404C1188 432 1178 446 1152 448L760 464C420 470 130 428 14 246Z'
function LeafShape({ tall }: { tall?: boolean }) {
  const id = tall ? 'lt' : 'lw'
  const veins = Array.from({ length: 30 }, (_, i) => 40 + i * 40)
  return (
    <svg viewBox={tall ? '0 0 480 1200' : '0 0 1200 480'} preserveAspectRatio="none" className={tall ? 'leaf-tall' : 'leaf-wide'} aria-hidden="true">
      <clipPath id={id}><path d={outline} /></clipPath>
      <g transform={tall ? 'matrix(0 1 -1 0 480 0)' : undefined}>
        <path d={outline} fill="#7A4B00" opacity=".25" transform="translate(5 9)" />
        <g clipPath={`url(#${id})`}>
          <rect width="1200" height="480" fill="#176C3E" />
          {veins.map((x, i) => (
            <g key={x} fill="none" stroke={i % 2 ? '#11603a' : '#1F7A48'} strokeWidth="13">
              <path d={`M${x} 244C${x + 26} 170 ${x + 34} 90 ${x + 70} -10`} /><path d={`M${x} 244C${x + 26} 318 ${x + 34} 398 ${x + 70} 498`} />
            </g>
          ))}
          <path d="M0 246C400 238 800 238 1200 242" stroke="#0E5A34" strokeWidth="20" fill="none" />
          <path d="M0 246C400 238 800 238 1200 242" stroke="#A9C96B" strokeWidth="9" fill="none" />
        </g>
      </g>
    </svg>
  )
}

const hints: [string, number, number][] = [['Pickles', 19, 30], ['On the side', 50, 22], ['Payasam', 86, 24], ['Crisp things', 23, 69], ['Rice and breads', 45, 73], ['Curries', 77, 72]]

export function Leaf({ ref, onOpen, full }: { ref?: Ref<HTMLDivElement>; onOpen: (l: Line) => void; full?: boolean }) {
  const { lines, ready } = useOrder()
  const { on, rest } = seat(lines)
  return (
    <div className="leaf-wrap">
      <div ref={ref} className="leaf" data-full={full || undefined}>
        <LeafShape /><LeafShape tall />
        {ready && !lines.length && hints.map(([t, x, y]) => <span key={t} className="leaf-hint" style={pos([x, y])}>{t}</span>)}
        <ul aria-label="Dishes on your leaf">
          {on.map((o) => <Served key={o.line.key} {...o} onOpen={onOpen} />)}
        </ul>
      </div>
      {rest.length > 0 && <p className="mt-2 text-center font-semibold">The leaf is full. Also in your order: {rest.map((l) => dishById(l.dish)!.name).join(', ')}.</p>}
    </div>
  )
}
const pos = ([x, y]: [number, number]) => ({ '--x': `${x}%`, '--y': `${y}%`, '--tx': `${100 - y}%`, '--ty': `${x}%` }) as CSSProperties

function Served({ line, at, size, onOpen }: { line: Line; at: [number, number]; size: [number, number]; onOpen: (l: Line) => void }) {
  const { flight } = useOrder()
  const el = useRef<HTMLButtonElement>(null)
  const d = dishById(line.dish)!
  const last = useRef(0)
  useLayoutEffect(() => {
    const b = el.current
    if (!b || line.qty === last.current) return
    const first = last.current === 0
    last.current = line.qty
    const from = flight(line.key)
    if (!from) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void b.animate({ opacity: [0, 1] }, 150)
    if (!first) return void b.animate({ transform: ['scale(1)', 'scale(1.1)', 'scale(1)'] }, { duration: 260, easing: 'ease-out' })
    const r = b.getBoundingClientRect()
    const dx = from.x - (r.left + r.width / 2)
    const dy = from.y - (r.top + r.height / 2)
    const s = from.w / r.width
    // Lifted off the counter, carried over, set down on the leaf.
    b.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${s})`, easing: 'cubic-bezier(.3,.6,.4,1)' },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 46}px) scale(1.14)`, offset: 0.55, easing: 'cubic-bezier(.5,0,.8,.6)' },
        { transform: 'translate(0, 0) scale(1.05, .95)', offset: 0.86, easing: 'ease-out' },
        { transform: 'none' },
      ],
      { duration: 560 },
    )
  }, [line.qty, line.key, flight])
  return (
    <li style={{ ...pos(at), '--w': `${size[0]}%`, '--tw': `${size[1]}%` } as CSSProperties}>
      <button ref={el} type="button" onClick={() => onOpen(line)} aria-label={`${d.name}, ${line.qty}. Change or remove`}>
        <DishPic dish={d} />
        {line.qty > 1 && <span className="qty">{line.qty}</span>}
      </button>
    </li>
  )
}
