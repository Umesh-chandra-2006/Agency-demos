import { useCallback, useEffect, useRef, useState } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { rupees, useMounted, useReducedMotion, wait } from '@shared/hooks'
import { Link, useQuery, useRoute } from '@shared/router'
import { Elevation, FlatDrawing, FloorDrawing, FloorWindows } from './drawings'
import { flatById, floors, freeOn, monthly, onFloor, price, short, shortest, statusName } from './data'
import { D, W, plans } from './plan'
import type { BuildingScene } from './scene'
import { useStore } from './store'
import { CompareButton, StatusTag } from './ui'

type Mode = 'drawing' | 'loading' | 'ready' | 'off'
type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }

/** Phones that would struggle keep the drawing, and can still ask for 3D. */
function weak() {
  const n = navigator as Nav
  return (n.deviceMemory ?? 8) <= 2 || (n.hardwareConcurrency ?? 8) <= 2 || Boolean(n.connection?.saveData) || /2g/.test(n.connection?.effectiveType ?? '')
}

export function Explorer() {
  const query = useQuery()
  const { go } = useRoute()
  const { night } = useStore()
  const reduced = useReducedMotion()
  const mounted = useMounted()
  const [demo] = useDemoState('realestate')
  const [mode, setMode] = useState<Mode>('drawing')
  const [why, setWhy] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const scene = useRef<BuildingScene | null>(null)
  const gone = useRef(false)
  const f = flatById(query.get('flat') ?? '')
  const asked = Number(query.get('floor')) || f?.floor || 0
  const floor = floors.includes(asked) ? asked : null
  const flat = f && f.floor === floor ? f : undefined

  const show = useCallback((n: number | null, id?: string) => go(n === null ? '/' : `/?floor=${n}${id ? `&flat=${id.toLowerCase()}` : ''}`, { keepScroll: true, replace: true }), [go])
  const latest = useRef({ show, floor, flat, night })
  latest.current = { show, floor, flat, night }

  const start = useCallback(async (slow = false) => {
    setMode('loading'); setWhy('')
    try {
      const [{ createScene }] = await Promise.all([import('./scene'), wait(slow ? 4000 : 0)])
      if (!canvas.current || scene.current) return
      const now = latest.current
      const s = await createScene(canvas.current, {
        reduced, night: now.night,
        onFloor: (n) => latest.current.show(n),
        onFlat: (id) => latest.current.show(latest.current.floor, id),
        labels: () => [...(layer.current?.querySelectorAll<HTMLElement>('.on-flat') ?? [])],
        onLost: () => { scene.current?.dispose(); scene.current = null; setMode('off'); setWhy('The 3D view stopped, so here is the drawing instead.') },
      })
      if (gone.current || scene.current) { s.dispose(); return }
      scene.current = s
      const cur = latest.current
      s.setNight(cur.night)
      s.setOpen(cur.floor); s.setChosen(cur.flat?.id ?? null)
      setMode('ready')
      if (cur.floor === null) setTimeout(() => s.hint(6), 900)
    } catch {
      setMode('off'); setWhy('Your browser cannot show the 3D view, so here is the drawing instead.')
    }
  }, [reduced])

  // The page is readable first. 3D starts when the browser is idle.
  useEffect(() => {
    gone.current = false
    if (demo === 'no3d') { setMode('off'); setWhy('Your browser cannot show the 3D view, so here is the drawing instead.'); return }
    if (demo !== 'slow3d' && weak()) { setMode('off'); setWhy('Showing the light version to save data and battery.'); return }
    let idle = 0, timer = 0
    const begin = () => { timer = window.setTimeout(() => { if ('requestIdleCallback' in window) idle = requestIdleCallback(() => void start(demo === 'slow3d'), { timeout: 2500 }); else void start(demo === 'slow3d') }, 300) }
    if (document.readyState === 'complete') begin()
    else addEventListener('load', begin, { once: true })
    return () => {
      gone.current = true
      removeEventListener('load', begin); clearTimeout(timer)
      if (idle) cancelIdleCallback(idle)
      scene.current?.dispose(); scene.current = null
    }
  }, [start, demo])
  useEffect(() => { scene.current?.setOpen(floor) }, [floor])
  useEffect(() => { scene.current?.setChosen(flat?.id ?? null) }, [flat?.id])
  useEffect(() => { scene.current?.setNight(night) }, [night])

  const three = mode === 'ready'
  const labels = floor !== null && onFloor(floor).map((x) => {
    const p = plans[x.letter]
    return (
      <button key={x.id} type="button" className="on-flat" data-letter={x.letter} data-s={x.status} data-show={!three || undefined} aria-pressed={flat?.id === x.id} tabIndex={-1} aria-hidden="true"
        style={three ? undefined : { left: `${((p.x + p.w / 2 + 0.4) / (W + 0.8)) * 100}%`, top: `${((p.y + p.h / 2 + 0.4) / (D + 0.8)) * 100}%`, transform: 'translate(-50%, -50%)' }}
        onClick={() => show(floor, x.id)}>
        <b>{x.id}</b><span>{x.status === 'free' ? shortest(price(x).total) : statusName[x.status]}</span>
      </button>
    )
  })
  return (
    <section className="stage" aria-label="Building explorer" onKeyDown={(e) => { if (e.key === 'Escape' && floor !== null) show(flat ? floor : null) }}>
      <div className="lift" role="group" aria-label="Floors">
        {floors.map((n) => (
          <button key={n} type="button" aria-pressed={floor === n} aria-label={`Floor ${n}, ${freeOn(n) ? `${freeOn(n)} of 4 free` : 'sold out'}`} onClick={() => show(floor === n ? null : n)}>
            <b>{n}</b><FloorWindows n={n} />
          </button>
        ))}
        <span aria-hidden="true" className="lift-g">G</span>
      </div>

      <div className="view" ref={layer} data-mode={mode}>
        {!three && (floor === null
          ? <Elevation open={floor} onFloor={(n) => show(n)} />
          : <div className="flatfloor"><div className="flatfloor-in"><FloorDrawing floor={floor} chosen={flat?.id} />{labels}</div></div>)}
        <canvas ref={canvas} aria-hidden="true" hidden={!three} />
        {three && labels}
        <p className="view-note" role="status"><span>
          {mode === 'loading' && 'Loading the 3D building. You can already use the floors.'}
          {mode === 'off' && <>{why} {demo !== 'no3d' && <button type="button" className="text-btn" onClick={() => void start()}>Try 3D</button>}</>}
          {three && floor === null && <span className="hide-sm">Pull a floor towards you. Drag sideways to walk around.</span>}
          {three && floor === null && <span className="only-sm">Swipe down on a floor to pull it out</span>}
        </span></p>
      </div>

      <div className="side" aria-live="polite">
        {floor === null ? (
          <>
            <h1>Pull out a floor. Look&nbsp;inside.</h1>
            <p className="mt-4 text-lg">Nine floors, 36 flats, one quiet lane in Hyderabad. {mounted && night ? 'Every lit window is a flat you can still buy.' : 'Switch to night and only the free flats light up.'}</p>
            <div className="mt-6 flex flex-wrap gap-3"><button type="button" className="btn btn-main" onClick={() => show(6)}>Open floor 6</button><Link to="/flats/" className="btn btn-line">See all flats</Link></div>
          </>
        ) : !flat ? (
          <>
            <div className="side-top"><h1 className="side-h">Floor {floor}</h1><button type="button" className="text-btn" onClick={() => show(null)}>Push it back</button></div>
            {freeOn(floor) === 0 && <p className="mt-2">This floor is sold out. {nextFree(floor) && <button type="button" className="text-btn" onClick={() => show(nextFree(floor)!)}>Go to floor {nextFree(floor)}</button>}</p>}
            <ul className="mt-3">
              {onFloor(floor).map((x) => (
                <li key={x.id}><button type="button" className="side-flat" onClick={() => show(floor, x.id)}>
                  <b>{x.id}</b><span>{x.beds} BHK, {x.corner.toLowerCase()} corner<br /><StatusTag s={x.status} /></span><span className="tabular-nums">{x.status === 'sold' ? '' : short(price(x).total)}</span>
                </button></li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <div className="side-top"><h1 className="side-h">Flat {flat.id}</h1><button type="button" className="text-btn" onClick={() => show(floor)}>Back to floor {floor}</button></div>
            <div className="side-cols">
              <FlatDrawing letter={flat.letter} />
              <div>
                <p className="mt-2 flex flex-wrap items-center gap-x-3">{flat.beds} BHK, {flat.sqft.toLocaleString('en-IN')} sq ft <StatusTag s={flat.status} /></p>
                {flat.status === 'sold'
                  ? <p className="mt-3">This one is taken. {sameShape(flat.id) && <button type="button" className="text-btn" onClick={() => { const s = flatById(sameShape(flat.id)!)!; show(s.floor, s.id) }}>Flat {sameShape(flat.id)} has the same plan and is free</button>}</p>
                  : <><p className="mt-2 text-2xl font-medium">{short(price(flat).total)}</p><p>about {rupees(monthly(flat))} a month with 25% down</p></>}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-3"><Link to={`/flat/${flat.id.toLowerCase()}/`} className="btn btn-main">Open flat {flat.id}</Link>{flat.status !== 'sold' && <CompareButton f={flat} />}</div>
          </>
        )}
      </div>
    </section>
  )
}
const nextFree = (n: number) => [...floors].filter(freeOn).sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0]
export const sameShape = (id: string) => {
  const f = flatById(id)!
  return floors.flatMap(onFloor).filter((x) => x.letter === f.letter && x.status === 'free').sort((a, b) => Math.abs(a.floor - f.floor) - Math.abs(b.floor - f.floor))[0]?.id
}
