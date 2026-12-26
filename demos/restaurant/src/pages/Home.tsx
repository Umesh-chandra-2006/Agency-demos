import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { rupees, useMounted } from '@shared/hooks'
import { Link, useRoute } from '@shared/router'
import { dishById, dishes, heatNames } from '../data'
import type { Dish } from '../data'
import { DishPic } from '../DishArt'
import { FloorArt } from '../floor'
import { Leaf } from '../Leaf'
import { useOrder } from '../store'
import { Heat, HeatSlider, VegMark } from '../ui'

const usual = ['matta', 'sambar', 'thoran', 'avial', 'pachadi', 'mango', 'inji', 'pappadam', 'palada']
const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width })

function Counter({ leaf }: { leaf: React.RefObject<HTMLDivElement | null> }) {
  const { addPlain, isOut } = useOrder()
  const [heat, setHeat] = useState(4)
  const [veg, setVeg] = useState(false)
  const [held, setHeld] = useState<Dish | null>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const drag = useRef<{ d: Dish; x: number; y: number; on: boolean } | null>(null)
  const skipClick = useRef(false)
  const list = dishes.filter((d) => d.heat <= heat && (!veg || d.veg))

  const over = (e: PointerEvent) => {
    const r = leaf.current!.getBoundingClientRect()
    return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom
  }
  const move = (e: PointerEvent) => {
    const g = drag.current
    if (!g) return
    if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) {
      g.on = true
      e.currentTarget.setPointerCapture(e.pointerId)
      setHeld(g.d)
    }
    if (g.on) {
      ghost.current!.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%)`
      leaf.current!.toggleAttribute('data-over', over(e))
    }
  }
  const drop = (e: PointerEvent, cancel?: boolean) => {
    const g = drag.current
    drag.current = null
    leaf.current?.removeAttribute('data-over')
    if (!g?.on) return
    skipClick.current = true
    setTimeout(() => (skipClick.current = false), 50)
    if (!cancel && over(e)) addPlain(g.d.id, { x: e.clientX, y: e.clientY, w: 120 })
    setHeld(null)
  }

  return (
    <div className="counter">
      <div className="wrap counter-bar">
        <HeatSlider id="heat" label="Serve me up to" value={heat} onChange={setHeat} />
        <label className="tick"><input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} />Veg only</label>
        <p className="counter-tip">Tap a dish, or drag it onto the leaf</p>
      </div>
      <ul className="tray" aria-label="Dishes on the counter">
        {list.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              disabled={isOut(d.id)}
              onPointerDown={(e) => e.button === 0 && !isOut(d.id) && (drag.current = { d, x: e.clientX, y: e.clientY, on: false })}
              onPointerMove={move}
              onPointerUp={drop}
              onPointerCancel={(e) => drop(e, true)}
              onDragStart={(e) => e.preventDefault()}
              onClick={(e) => !skipClick.current && addPlain(d.id, centre(e.currentTarget.querySelector('svg')!.getBoundingClientRect()))}
            >
              <DishPic dish={d} />
              <b>{d.name}</b>
              <span className="tray-line"><VegMark veg={d.veg} />{isOut(d.id) ? 'Sold out' : rupees(d.price)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div ref={ghost} className="held" aria-hidden="true" data-on={held ? '' : undefined}>{held && <DishPic dish={held} />}</div>
    </div>
  )
}

const today = [['Monday to Saturday', '12 noon to 3 pm, 7 pm to 10 pm'], ['Sunday', 'Lunch only, 12 noon to 3:30 pm']]

export function Home() {
  const leaf = useRef<HTMLDivElement>(null)
  const { lines, addPlain, clear, ready } = useOrder()
  const { go } = useRoute()
  const mounted = useMounted()
  const serveUsual = () => {
    const r = leaf.current!.getBoundingClientRect()
    // One plate after another, quicker as it goes, like being served.
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    usual.forEach((id, i) => setTimeout(() => addPlain(id, { x: r.left + r.width * 0.5, y: r.bottom + 60, w: 90 }), calm ? 0 : 480 * (1 - 0.86 ** i)))
  }
  return (
    <main id="main">
      <section className="wall">
        <div className="wrap hero-top">
          <h1 className="sign hero-sign">Your leaf is ready</h1>
          <div className="hero-act">
            {mounted && ready && lines.length > 0 ? (
              <>
                <Link to="/order/" className="btn btn-red">Check your order</Link>
                <button type="button" className="btn btn-plain" onClick={clear}>Clear the leaf</button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-red" onClick={serveUsual}>Serve me the usual</button>
                <Link to="/menu/" className="btn btn-plain">Read the menu</Link>
              </>
            )}
          </div>
        </div>
        <div className="leaf-room"><Leaf ref={leaf} onOpen={(l) => go(`/?${new URLSearchParams({ dish: l.dish, line: l.key })}`, { keepScroll: true })} /></div>
      </section>
      <Counter leaf={leaf} />

      <section className="bg-chilli py-16 text-white md:py-24">
        <div className="wrap">
          <h2 className="sign text-5xl md:text-7xl">How hot is hot?</h2>
          <p className="mt-4 max-w-[52ch] text-xl">Erivu means chilli heat. Every curry can be cooked at any level, so pick yours without being shy.</p>
          <ol className="levels">
            {([['matta', 'Children love it'], ['moilee', 'A little pepper'], ['sambar', 'You will notice'], ['chicken', 'Keep the rice close'], ['meen', 'How our cooks eat']] as const).map(([id, say], i) => (
              <li key={id}>
                <DishPic dish={dishById(id)!} />
                <div><h3 className="sign text-3xl">{heatNames[i]}</h3><p>{say}. Try the {dishById(id)!.name.toLowerCase()}.</p></div>
                {i > 0 && <Heat n={i} />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-steel py-16 md:py-24">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="sign text-5xl md:text-6xl">Sit where you like</h2>
            <p className="mt-4 max-w-[44ch] text-xl">Window for the breeze, fan for the afternoon, or right by the kitchen if you like to watch.</p>
            <Link to="/tables/" className="btn btn-green mt-7">Choose a table</Link>
          </div>
          <FloorArt />
        </div>
      </section>

      <section className="wall py-16 md:py-24">
        <div className="wrap grid gap-10 md:grid-cols-2">
          <h2 className="sign text-5xl md:text-6xl">Lunch is the big meal</h2>
          <dl className="grid gap-5 text-xl">
            {today.map(([d, t]) => <div key={d}><dt className="font-bold">{d}</dt><dd>{t}</dd></div>)}
            <div><dt className="font-bold">Takeaway</dt><dd>Packed in the leaf and paper, ready in about 20 minutes</dd></div>
          </dl>
        </div>
      </section>
    </main>
  )
}
