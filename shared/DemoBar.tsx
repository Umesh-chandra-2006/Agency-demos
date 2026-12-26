import { useEffect, useId, useRef, useState } from 'react'
import { agency, contactLink } from './agency.config'
import { useStored } from './hooks'

export type DemoStateOption = { id: string; label: string }

/** Which sample state (loading, error and so on) the visitor asked to see. */
export const useDemoState = (demo: string) => useStored(`${demo}:demo-state`, 'normal', 'session')

/**
 * Behaviour only. Each demo styles .demo-bar in its own CSS.
 */
export function DemoBar({ demo, about, states }: { demo: string; about: string; states: DemoStateOption[] }) {
  const [state, setState] = useDemoState(demo)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const id = useId()
  const contact = contactLink(about)
  const gallery = import.meta.env.BASE_URL.replace(/[^/]+\/$/, '')

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (e.key !== 'Escape') return
        box.current?.querySelector('button')?.focus()
      } else if (box.current?.contains(e.target as Node)) return
      setOpen(false)
    }
    addEventListener('keydown', close)
    addEventListener('pointerdown', close)
    return () => {
      removeEventListener('keydown', close)
      removeEventListener('pointerdown', close)
    }
  }, [open])

  return (
    <aside className="demo-bar" aria-label="About this demo">
      <a href={gallery} className="demo-bar-home">
        All demos<span className="demo-bar-wide"> by {agency.name}</span>
      </a>
      <p>
        Demo site<span className="demo-bar-wide">, not a real business</span>
      </p>
      <div ref={box} className="demo-bar-states">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          States
        </button>
        <fieldset id={id} hidden={!open}>
          <legend>See how the site handles</legend>
          {[{ id: 'normal', label: 'Everything working' }, ...states].map((s) => (
            <label key={s.id}>
              <input type="radio" name={id} checked={state === s.id} onChange={() => setState(s.id)} />
              {s.label}
            </label>
          ))}
        </fieldset>
      </div>
      {contact && (
        <a className="demo-bar-cta" href={contact}>
          Get a site<span className="demo-bar-wide"> like this</span>
        </a>
      )}
    </aside>
  )
}
