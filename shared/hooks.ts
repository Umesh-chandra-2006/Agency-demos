import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

const noop = () => () => {}
/** False while prerendering and during hydration, then true. */
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false)

export function useMedia(query: string, fallback = false) {
  return useSyncExternalStore(
    useCallback(
      (cb: () => void) => {
        const m = matchMedia(query)
        m.addEventListener('change', cb)
        return () => m.removeEventListener('change', cb)
      },
      [query],
    ),
    () => matchMedia(query).matches,
    () => fallback,
  )
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')

/** State kept on this device. Starts from `initial`, then loads after hydration. */
export function useStored<T>(key: string, initial: T, where: 'local' | 'session' = 'local') {
  const [value, setValue] = useState<T>(initial)
  const [ready, setReady] = useState(false)
  const store = () => (where === 'local' ? localStorage : sessionStorage)
  const latest = useRef(value)
  latest.current = value

  useEffect(() => {
    const load = () => {
      try {
        const raw = store().getItem(key)
        if (raw) setValue(JSON.parse(raw) as T)
      } catch {
        /* storage blocked or damaged: carry on in memory */
      }
    }
    load()
    setReady(true)
    const sync = (e: Event) => {
      if ((e as CustomEvent<string>).detail === key) load()
    }
    addEventListener('stored', sync)
    return () => removeEventListener('stored', sync)
  }, [key])

  const save = useCallback(
    (next: T | ((prev: T) => T)) => {
      const v = typeof next === 'function' ? (next as (p: T) => T)(latest.current) : next
      latest.current = v
      setValue(v)
      try {
        store().setItem(key, JSON.stringify(v))
        dispatchEvent(new CustomEvent('stored', { detail: key }))
      } catch {
        /* storage blocked: the page still works until it is closed */
      }
    },
    [key],
  )
  return [value, save, ready] as const
}

/** Repeatable random numbers, so sample data is the same on every visit in a day. */
export function seeded(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const rupees = (n: number) => '₹' + inr.format(Math.round(n))
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
