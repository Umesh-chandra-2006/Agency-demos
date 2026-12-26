import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '@shared/router'
import { byId } from './data'
import { photos } from './photos'

type Body = { x: number; y: number; r: number; vx: number; vy: number; vr: number; s: number; to: { x: number; y: number; r: number; s: number } | null; held: boolean }
type Drag = { i: number; id: number; ox: number; oy: number; sx: number; sy: number; px: number; py: number; t: number; vx: number; vy: number; moved: boolean }
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const PHONE = '(max-width: 767px)'

/** Loose photographs. x and y are offsets from each photo's resting place, so the page is laid out before any script runs. */
export function Lookbook() {
  const table = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const bodies = useRef<Body[]>(photos.map((p) => ({ x: 0, y: 0, r: p.r, vx: 0, vy: 0, vr: 0, s: 1, to: null, held: false })))
  const raf = useRef(0), last = useRef(0), top = useRef(20)
  const drag = useRef<Drag | null>(null)
  const justDragged = useRef(false)
  const [turned, setTurned] = useState<string | null>(null)
  const [tidy, setTidy] = useState(false)
  const [said, setSaid] = useState('')

  const rest = (i: number) => {
    const b = table.current!, m = matchMedia(PHONE).matches, p = photos[i]
    return { x: (m ? p.m[0] : p.x) * b.clientWidth, y: (m ? p.m[1] : p.y) * b.clientHeight }
  }
  const draw = (i: number) => {
    const b = bodies.current[i], el = cards.current[i]
    if (el) el.style.transform = `translate(-50%, -50%) translate(${b.x}px, ${b.y}px) rotate(${b.r}deg) scale(${b.s})`
  }

  const tick = useCallback((now: number) => {
    raf.current = 0
    const dt = Math.min(0.032, last.current ? (now - last.current) / 1000 : 0.016)
    last.current = now
    const T = table.current
    if (!T) return
    let busy = false
    bodies.current.forEach((b, i) => {
      if (b.held) return
      if (b.to) {
        const k = 130, c = 20
        const go = (key: 'x' | 'y' | 'r' | 's', vk: 'vx' | 'vy' | 'vr') => { b[vk] += ((b.to![key] - b[key]) * k - b[vk] * c) * dt; b[key] += b[vk] * dt }
        go('x', 'vx'); go('y', 'vy'); go('r', 'vr')
        b.s += (b.to.s - b.s) * Math.min(1, dt * 12)
        if (Math.hypot(b.to.x - b.x, b.to.y - b.y) < 0.4 && Math.hypot(b.vx, b.vy) < 6) Object.assign(b, b.to, { vx: 0, vy: 0, vr: 0, to: null })
        busy = true
      } else if (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) > 3) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt
        const f = Math.exp(-3.4 * dt)
        b.vx *= f; b.vy *= f; b.vr *= Math.exp(-4.2 * dt)
        // The table has a rim: photos bounce off it softly.
        const o = rest(i), px = o.x + b.x, py = o.y + b.y, pad = 34
        // Coasting photos also stop short of the headline. Dragging one there by hand is fine.
        const words = matchMedia(PHONE).matches ? 0 : T.clientWidth * 0.36, was = px - b.vx * dt
        if (b.vx < 0 && px < words && was >= words) { b.x += words - px; b.vx *= -0.45; b.vr *= -0.6 }
        if (px < pad) { b.x += pad - px; b.vx = Math.abs(b.vx) * 0.45; b.vr *= -0.6 }
        if (px > T.clientWidth - pad) { b.x -= px - T.clientWidth + pad; b.vx = -Math.abs(b.vx) * 0.45; b.vr *= -0.6 }
        if (py < pad) { b.y += pad - py; b.vy = Math.abs(b.vy) * 0.45 }
        if (py > T.clientHeight - pad) { b.y -= py - T.clientHeight + pad; b.vy = -Math.abs(b.vy) * 0.45 }
        busy = true
      } else { b.vx = b.vy = b.vr = 0; return }
      draw(i)
    })
    if (busy) raf.current = requestAnimationFrame(tick)
    else last.current = 0
  }, [])
  const wake = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(tick) }, [tick])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const send = (fn: (i: number) => Body['to']) => {
    bodies.current.forEach((b, i) => {
      const to = fn(i)!
      if (calm()) { Object.assign(b, to, { vx: 0, vy: 0, vr: 0, to: null }); draw(i) } else b.to = to
    })
    wake()
  }
  const arrange = () => {
    const T = table.current!, phone = matchMedia(PHONE).matches
    const cols = T.clientWidth < 1024 ? 3 : 5, left = phone ? 0 : T.clientWidth * (cols === 3 ? 0.36 : 0.32), w = (T.clientWidth - left) / cols, rows = Math.ceil(photos.length / cols), h = T.clientHeight / rows
    send((i) => {
      const o = rest(i), el = cards.current[i]!
      return { x: left + w * ((i % cols) + 0.5) - o.x, y: h * (Math.floor(i / cols) + 0.5) - o.y, r: 0, s: Math.min(1, (w - 14) / el.offsetWidth, (h - 14) / el.offsetHeight) }
    })
    setTurned(null); setTidy(true); setSaid('Photos laid out in rows.')
  }
  const scatter = () => { send((i) => ({ x: 0, y: 0, r: photos[i].r, s: 1 })); setTidy(false); setSaid('Photos back on the table.') }
  const toss = () => {
    setTidy(false); setTurned(null)
    if (calm()) { send((i) => ({ x: (Math.random() - 0.5) * 160, y: (Math.random() - 0.5) * 120, r: photos[i].r * -1, s: 1 })); return }
    bodies.current.forEach((b) => { const a = Math.random() * 6.28, v = 700 + Math.random() * 900; Object.assign(b, { to: null, s: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: (Math.random() - 0.5) * 260 }) })
    wake()
  }
  // Keep photos on the table when it changes size.
  useEffect(() => {
    let w = innerWidth
    const fix = () => { if (innerWidth === w) return; w = innerWidth; bodies.current.forEach((b, i) => { Object.assign(b, { x: 0, y: 0, r: photos[i].r, s: 1, vx: 0, vy: 0, vr: 0, to: null }); draw(i) }); setTidy(false) }
    addEventListener('resize', fix)
    return () => removeEventListener('resize', fix)
  }, [])

  const lift = (i: number) => { cards.current[i]!.style.zIndex = String(++top.current) }
  const down = (i: number) => (e: React.PointerEvent) => {
    if (e.button || drag.current) return
    const b = bodies.current[i], T = table.current!.getBoundingClientRect(), o = rest(i)
    b.to = null; b.vx = b.vy = b.vr = 0; b.held = true // caught, even in flight
    justDragged.current = false
    lift(i)
    drag.current = { i, id: e.pointerId, ox: e.clientX - T.left - o.x - b.x, oy: e.clientY - T.top - o.y - b.y, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, t: e.timeStamp, vx: 0, vy: 0, moved: false }
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const el = cards.current[d.i]!, b = bodies.current[d.i]
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return
      d.moved = true
      el.setPointerCapture(e.pointerId)
      el.dataset.held = ''
      if (b.s < 1) b.s = 1
    }
    const dx = e.clientX - d.px, dy = e.clientY - d.py, dt = Math.max(1, e.timeStamp - d.t) / 1000
    // Held off centre, a photo swings. The point under the finger stays under the finger.
    const turn = Math.max(-4, Math.min(4, ((d.ox * dy - d.oy * dx) / (el.offsetWidth * el.offsetHeight)) * 34))
    const a = (turn * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a)
    const ox = d.ox * cos - d.oy * sin, oy = d.ox * sin + d.oy * cos
    b.x += dx + d.ox - ox; b.y += dy + d.oy - oy; b.r += turn
    d.ox = ox; d.oy = oy
    d.vx = d.vx * 0.6 + (dx / dt) * 0.4; d.vy = d.vy * 0.6 + (dy / dt) * 0.4
    b.vr = b.vr * 0.6 + (turn / dt) * 0.4
    d.px = e.clientX; d.py = e.clientY; d.t = e.timeStamp
    draw(d.i)
  }
  const up = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const b = bodies.current[d.i]
    b.held = false
    delete cards.current[d.i]!.dataset.held
    if (!d.moved) return
    justDragged.current = true
    setTidy(false)
    const still = e.timeStamp - d.t > 90 || calm()
    const cap = (v: number) => Math.max(-3200, Math.min(3200, v))
    b.vx = still ? 0 : cap(d.vx); b.vy = still ? 0 : cap(d.vy); b.vr = still ? 0 : Math.max(-400, Math.min(400, b.vr))
    // A small push keeps a photo that was let go past the rim on the table.
    if (still) b.vx = b.vx || 4
    wake()
  }
  const key = (i: number) => (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 90 : 30
    const d = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, number[]>)[e.key]
    if (e.key === 'Escape' && turned) { turn(null, i); return }
    if (!d) return
    e.preventDefault()
    const b = bodies.current[i], o = rest(i), T = table.current!, t = b.to ?? b
    lift(i)
    b.to = { x: Math.max(34, Math.min(T.clientWidth - 34, o.x + t.x + d[0])) - o.x, y: Math.max(34, Math.min(T.clientHeight - 34, o.y + t.y + d[1])) - o.y, r: t.r, s: t.s }
    if (calm()) { Object.assign(b, b.to, { to: null }); draw(i) } else wake()
  }
  const turn = (id: string | null, i: number) => {
    if (justDragged.current) { justDragged.current = false; return }
    setTurned(id); lift(i)
    if (id) requestAnimationFrame(() => cards.current[i]?.querySelector<HTMLElement>('.photo-back a')?.focus({ preventScroll: true }))
    else requestAnimationFrame(() => cards.current[i]?.querySelector<HTMLElement>('.photo-front')?.focus({ preventScroll: true }))
  }

  return (
    <section className="lookbook" aria-label="Lookbook">
      <div className="look-text">
        <h1>Go on, make a mess</h1>
        <p>Throw the photos around. Turn one over to see what to wear with it.</p>
        <Link to="/shop/" className="btn btn-main">Shop the clothes</Link>
      </div>
      <div className="look-table" ref={table}>
        {photos.map((p, i) => {
          const back = turned === p.id
          return (
            <div key={p.id} ref={(el) => { cards.current[i] = el }} className="photo" data-shape={p.w > p.h ? 'wide' : p.w === p.h ? 'square' : 'tall'}
              style={{ '--x': p.x, '--y': p.y, '--mx': p.m[0], '--my': p.m[1], transform: `translate(-50%, -50%) rotate(${p.r}deg)` } as React.CSSProperties}
              onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key(i)} onClickCapture={(e) => { if (justDragged.current) { e.preventDefault(); e.stopPropagation(); justDragged.current = false } }}>
              <div className="photo-in" data-back={back || undefined}>
                <button type="button" className="photo-front" aria-label={`${p.alt}. Turn over. Arrow keys move it.`} inert={back} onClick={() => turn(p.id, i)}>
                  <img src={p.src} width={p.w} height={p.h} alt="" draggable={false} fetchPriority={i < 3 ? 'high' : undefined} />
                </button>
                <div className="photo-back" inert={!back}>
                  <p className="photo-title">{p.title}</p>
                  <ul>{p.pieces.map((id) => <li key={id}><Link to={`/piece/${id}/`} draggable={false}>{byId(id)!.name}</Link></li>)}</ul>
                  <button type="button" onClick={() => turn(null, i)}>Turn back</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="look-tools">
        {tidy ? <button type="button" className="btn btn-line" onClick={scatter}>Mess it up again</button> : <button type="button" className="btn btn-line" onClick={arrange}>Tidy up</button>}
        <button type="button" className="btn btn-line" onClick={toss}>Throw them all</button>
        <Link to="/shop/" className="btn btn-main phone-shop">Shop the clothes</Link>
        <p className="sr-only" role="status">{said}</p>
      </div>
    </section>
  )
}
