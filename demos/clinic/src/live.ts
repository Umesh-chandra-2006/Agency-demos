import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Slot } from './data'

/* Slots that "other patients" took while this page was open. Simulated, in memory only. */
let gone: Set<string> = new Set()
const empty: Set<string> = new Set()
const subs = new Set<() => void>()

export function takeSlot(id: string) {
  gone = new Set(gone).add(id)
  subs.forEach((f) => f())
}
export const useGone = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => gone,
    () => empty,
  )

/** Every few seconds one visible free slot goes. The chosen slot is never touched. */
export function useLiveTaking(slots: Slot[], keep: string | null) {
  const [last, setLast] = useState<Slot | null>(null)
  useEffect(() => {
    const t = setInterval(() => {
      const free = slots.filter((s) => !s.taken && s.id !== keep)
      if (document.hidden || free.length < 4) return
      const pick = free[Math.floor(Math.random() * free.length)]
      takeSlot(pick.id)
      setLast(pick)
    }, 14000)
    return () => clearInterval(t)
  }, [slots, keep])
  return last
}
