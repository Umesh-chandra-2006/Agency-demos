import { useCallback, useEffect, useRef, useState } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { useReducedMotion, wait } from '@shared/hooks'
import { barKg, onBar, plates } from './data'
import type { Plan } from './data'
import type { BarScene } from './scene'

/** The bar from the side, in plain HTML. It is the axis of every page and the stand-in when there is no 3D. */
export function FlatBar({ plan, big }: { plan: Plan; big?: boolean }) {
  const on = onBar(plan)
  const side = (left: boolean) => (
    <span className="sleeve" data-left={left || undefined}>
      {(left ? [...plates].reverse() : plates).map((p) => <i key={p.id} data-on={on.includes(p.id) || undefined} style={{ '--h': p.r / 0.225, '--t': p.t / 0.067, background: p.hex } as React.CSSProperties} />)}
      <i className="collar" data-on={plan.months > 1 || undefined} style={{ order: left ? -1 : 1 }} />
    </span>
  )
  return <div className="flatbar" data-big={big || undefined} aria-hidden="true">{side(true)}<span className="shaft" />{side(false)}</div>
}

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
const weak = () => { const n = navigator as Nav; return (n.deviceMemory ?? 8) <= 2 || (n.hardwareConcurrency ?? 8) <= 2 || Boolean(n.connection?.saveData) || /2g/.test(n.connection?.effectiveType ?? '') }

export function Bar({ plan }: { plan: Plan }) {
  const reduced = useReducedMotion()
  const [demo] = useDemoState('gym')
  const [mode, setMode] = useState<'flat' | 'loading' | 'ready' | 'off'>('flat')
  const [why, setWhy] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<BarScene | null>(null), gone = useRef(false)
  const latest = useRef(plan)
  latest.current = plan

  const start = useCallback(async (slow = false) => {
    setMode('loading'); setWhy('')
    try {
      const [{ createBar }] = await Promise.all([import('./scene'), wait(slow ? 4000 : 0)])
      if (!canvas.current || scene.current || gone.current) return
      const p = latest.current
      const s = await createBar(canvas.current, { reduced, on: onBar(p), collars: p.months > 1, onLost: () => { scene.current?.dispose(); scene.current = null; setMode('off'); setWhy('The 3D bar stopped, so here is the flat one.') } })
      if (gone.current || scene.current) { s.dispose(); return }
      scene.current = s
      s.set(onBar(latest.current), latest.current.months > 1)
      setMode('ready')
    } catch { setMode('off'); setWhy('Your browser cannot show the 3D bar, so here is the flat one.') }
  }, [reduced])

  // The page is readable first. 3D starts when the browser is idle.
  useEffect(() => {
    gone.current = false
    if (demo === 'no3d') { setMode('off'); setWhy('Your browser cannot show the 3D bar, so here is the flat one.'); return }
    if (demo !== 'slow3d' && weak()) { setMode('off'); setWhy('Showing the flat bar to save data and battery.'); return }
    let idle = 0, timer = 0
    const go = () => void start(demo === 'slow3d')
    const begin = () => { timer = window.setTimeout(() => { if ('requestIdleCallback' in window) idle = requestIdleCallback(go, { timeout: 2500 }); else go() }, 300) }
    if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true })
    return () => { gone.current = true; removeEventListener('load', begin); clearTimeout(timer); if (idle) cancelIdleCallback(idle); scene.current?.dispose(); scene.current = null }
  }, [start, demo])
  useEffect(() => { scene.current?.set(onBar(plan), plan.months > 1) }, [plan])

  return (
    <div className="bar" data-mode={mode}>
      {mode !== 'ready' && <FlatBar plan={plan} big />}
      <canvas ref={canvas} hidden={mode !== 'ready'} role="img" aria-label={`Barbell loaded to ${barKg(plan)} kg`} />
      <p className="bar-note" role="status">
        {mode === 'loading' && 'Loading the 3D bar...'}
        {mode === 'off' && <>{why} {demo !== 'no3d' && <button type="button" className="text-link" onClick={() => void start()}>Try 3D</button>}</>}
      </p>
      {mode === 'ready' && <button type="button" className="push" onClick={() => scene.current?.push()}>Spin it<span className="hide-sm">, or drag the bar</span></button>}
    </div>
  )
}
