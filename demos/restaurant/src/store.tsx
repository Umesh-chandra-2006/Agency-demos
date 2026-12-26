import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { useStored } from '@shared/hooks'
import { bill, dishById, keyOf, plain, soldOut } from './data'
import type { Line } from './data'

export type Booking = { table: number; day: string; time: string; people: number; name: string }
type Spot = { x: number; y: number; w: number }
type Ctx = {
  lines: Line[]
  ready: boolean
  count: number
  total: number
  add: (l: Omit<Line, 'key' | 'qty'>, qty?: number, from?: Spot) => void
  addPlain: (dish: string, from?: Spot) => void
  replace: (key: string, l: Omit<Line, 'key' | 'qty'>, qty: number) => void
  setQty: (key: string, qty: number) => void
  clear: () => void
  /** Where a new dish flew from, read once by the leaf. */
  flight: (key: string) => Spot | undefined
  said: string
  isOut: (dish: string) => boolean
  booking: Booking | null
  setBooking: (b: Booking | null) => void
}
const C = createContext<Ctx | null>(null)
export const useOrder = () => useContext(C)!

export function OrderProvider({ children }: { children: ReactNode }) {
  const [raw, setLines, ready] = useStored<Line[]>('restaurant:lines', [])
  const [booking, setBooking] = useStored<Booking | null>('restaurant:table', null)
  const [demo] = useDemoState('restaurant')
  const [said, setSaid] = useState('')
  const flights = useRef(new Map<string, Spot>())
  const lines = useMemo(() => raw.filter((l) => dishById(l.dish) && l.qty > 0), [raw])
  const isOut = useCallback((id: string) => demo === 'soldout' && soldOut.includes(id), [demo])

  const add = useCallback<Ctx['add']>((l, qty = 1, from) => {
    const key = keyOf(l)
    if (from) flights.current.set(key, from)
    setLines((ls) => (ls.some((x) => x.key === key) ? ls.map((x) => (x.key === key ? { ...x, qty: Math.min(20, x.qty + qty) } : x)) : [...ls, { ...l, key, qty }]))
    setSaid(`${dishById(l.dish)!.name} added to your leaf.`)
  }, [setLines])

  const value = useMemo<Ctx>(() => ({
    lines, ready, isOut, booking, setBooking, said, add,
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: bill(lines).food,
    addPlain: (id, from) => add(plain(dishById(id)!), 1, from),
    replace: (old, l, qty) => {
      const key = keyOf(l)
      setLines((ls) => {
        const merged = ls.find((x) => x.key === key && x.key !== old)
        if (merged) return ls.filter((x) => x.key !== old).map((x) => (x.key === key ? { ...x, qty: Math.min(20, x.qty + qty) } : x))
        return ls.map((x) => (x.key === old ? { ...l, key, qty } : x))
      })
      setSaid(`${dishById(l.dish)!.name} updated.`)
    },
    setQty: (key, qty) => {
      const l = lines.find((x) => x.key === key)
      setLines((ls) => (qty < 1 ? ls.filter((x) => x.key !== key) : ls.map((x) => (x.key === key ? { ...x, qty: Math.min(20, qty) } : x))))
      if (l) setSaid(qty < 1 ? `${dishById(l.dish)!.name} removed.` : `${dishById(l.dish)!.name}, ${qty}.`)
    },
    clear: () => { setLines([]); setSaid('Your leaf is empty.') },
    flight: (key) => { const f = flights.current.get(key); flights.current.delete(key); return f },
  }), [lines, ready, isOut, booking, setBooking, said, add, setLines])

  return <C.Provider value={value}>{children}<p className="sr-only" role="status">{said}</p></C.Provider>
}
