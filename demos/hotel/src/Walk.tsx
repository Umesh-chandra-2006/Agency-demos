import { useEffect, useRef, useState } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { useReducedMotion } from '@shared/hooks'
import { Link } from '@shared/router'
import { Dog, Slab } from './Hill'
import { stops, waits } from './stops'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const at = (list: number[], p: number) => { const i = Math.min(list.length - 2, Math.floor(p)); return lerp(list[i], list[i + 1], p - i) }
const clock = (m: number) => { const h = Math.floor(m / 60), n = Math.floor((m % 60) / 5) * 5; return `${h % 12 || 12}:${String(n).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` }
const HOLD = 0.42 // share of a leg's scroll spent standing at a stop

/** Five pictures in reading order. With scripts and motion they become one hill that scrolling climbs. */
export function Walk() {
  const root = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null), hill = useRef<HTMLDivElement>(null), dog = useRef<HTMLDivElement>(null)
  const time = useRef<HTMLElement>(null), alt = useRef<HTMLElement>(null)
  const jump = useRef<(i: number) => void>((i) => document.getElementById(stops[i].id)?.scrollIntoView())
  const reduced = useReducedMotion()
  const [demo] = useDemoState('hotel')
  const [on, setOn] = useState(false)
  const [here, setHere] = useState(0)

  useEffect(() => {
    if (reduced || demo === 'still') return
    let dead = false, stop = () => {}
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      // Someone already reading further down keeps the still pictures, so nothing moves under them.
      if (dead || scrollY > 80) return
      gsap.registerPlugin(ScrollTrigger)
      setOn(true)
      await new Promise((r) => requestAnimationFrame(r))
      if (dead) return
      const el = root.current!, box = view.current!, H = hill.current!, D = dog.current!
      const ways = [...H.querySelectorAll<SVGPathElement>('.path')], long = ways.map((w) => w.getTotalLength())
      const fogs = [...box.querySelectorAll<HTMLElement>('.fog i')]
      let W = 0, S = 0, vw = 0, vh = 0, seen = -1, was = 0
      const size = () => { vw = box.clientWidth; vh = box.clientHeight; const s = H.querySelector<HTMLElement>('.stop')!; W = s.offsetWidth; S = s.offsetHeight }
      const o = { p: 0 }
      const draw = () => {
        const p = Math.max(0, Math.min(4, o.p)), fx = at(stops.map((s) => s.fx), p), sit = at([1, 0.5, 0.5, 0.5, 0.5], p)
        const x = -Math.max(0, Math.min(W - vw, fx * W - vw / 2)), y = -((4 - p) * S + (S - vh) * sit)
        H.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
        // Bhutu covers the same ground, along the drawn path.
        const i = Math.min(3, Math.floor(p)), f = p - i, a = (1 - waits[i]) * long[i], b = waits[i + 1] * long[i + 1], d = f * (a + b)
        const n = d <= a ? i : i + 1, q = d <= a ? waits[i] * long[i] + d : d - a, pt = ways[n].getPointAtLength(q), ahead = ways[n].getPointAtLength(Math.min(long[n], q + 6))
        const k = W / 1440, step = (i * 2000 + d) / 16
        const back = p < was - 0.0005, dir = Math.abs(ahead.x - pt.x) > 1 ? Math.sign(ahead.x - pt.x) * (back ? -1 : 1) : 0
        if (dir) D.dataset.dir = String(dir)
        was = p
        D.style.transform = `translate3d(${(pt.x * k).toFixed(1)}px, ${(((4 - n) * 1000 + pt.y) * k).toFixed(1)}px, 0)`
        D.style.setProperty('--step', Math.sin(step).toFixed(2))
        fogs.forEach((g, j) => { const s = j % 2 ? 1 : -1; g.style.transform = `translate3d(${(s * Math.min(p, 1.5) * (30 + j * 8)).toFixed(1)}vw, ${(p * 4).toFixed(1)}vh, 0)`; g.style.opacity = Math.max(0, 1 - p * (0.8 + j * 0.06)).toFixed(3) })
        time.current!.textContent = clock(at(stops.map((s) => s.mins), p)); alt.current!.textContent = `${Math.round(at(stops.map((s) => s.alt), p)).toLocaleString('en-IN')} m`
        const near = Math.round(p)
        if (near !== seen) { seen = near; setHere(near) }
      }
      size()
      const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, onUpdate: draw, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5, onRefresh: () => { size(); draw() } } })
      const marks = [0]
      tl.to({}, { duration: HOLD / 2 })
      for (let i = 1; i < 5; i++) { tl.to(o, { p: i, duration: 1 }); tl.to({}, { duration: i === 4 ? HOLD * 0.8 : HOLD }); marks.push(tl.duration() - (i === 4 ? HOLD * 0.4 : HOLD / 2)) }
      const trig = tl.scrollTrigger!
      jump.current = (i) => scrollTo({ top: i ? trig.start + (marks[i] / tl.duration()) * (trig.end - trig.start) : 0, behavior: 'smooth' })
      draw()
      stop = () => { trig.kill(); tl.kill(); H.style.transform = ''; jump.current = (i) => document.getElementById(stops[i].id)?.scrollIntoView() }
    }
    let timer = 0
    const begin = () => { timer = window.setTimeout(() => void start(), 200) }
    if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true })
    return () => { dead = true; clearTimeout(timer); removeEventListener('load', begin); stop(); setOn(false) }
  }, [reduced, demo])

  // Tabbing to a link brings its part of the hill into view.
  const focus = (i: number) => { if (!on) return; view.current!.scrollTop = 0; if (here !== i) jump.current(i) }

  return (
    <div className="walk" ref={root} data-on={on || undefined}>
      <div className="walk-view" ref={view}>
        <div className="hill" ref={hill}>
          {stops.map((s, i) => (
            <section key={s.id} id={s.id} className="stop" data-side={s.side} style={{ '--fx': s.fx } as React.CSSProperties} aria-labelledby={s.id + '-h'} onFocus={() => focus(i)}>
              <div className="art"><Slab i={i} /></div>
              <div className="stop-text">
                {i === 0 ? <h1 id="gate-h">{s.title}</h1> : <h2 id={s.id + '-h'}>{s.title}</h2>}
                <p>{s.text}</p>
                <Link to={s.to} className={i === 0 || i === 4 ? 'btn btn-main' : 'text-link'}>{s.link}</Link>
              </div>
            </section>
          ))}
          <div className="fog" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="dog" ref={dog} hidden={!on}><Dog /></div>
        </div>
        <nav className="map" aria-label="Stops on the path">
          <p aria-hidden="true"><b ref={time}>{stops[0].time}</b><span ref={alt}>2,140 m</span></p>
          <ol>{stops.map((s, i) => <li key={s.id}><button type="button" aria-current={here === i ? 'step' : undefined} onClick={() => jump.current(i)}>{s.name}</button></li>)}</ol>
        </nav>
      </div>
    </div>
  )
}
