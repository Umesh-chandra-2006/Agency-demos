import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useStored } from '@shared/hooks'
import { nightsOf, startStay } from './data'
import type { Plan, Room, Stay } from './data'

type Sent = { ref: string; name: string; total: number }
type Store = { stay: Stay; set: (x: Partial<Stay>) => void; opt: (x: Partial<Room>) => void; plan: Plan; setPlan: (p: Plan) => void; sent: Sent | null; setSent: (s: Sent | null) => void; ready: boolean; said: string; say: (s: string) => void }
const Ctx = createContext<Store | null>(null)
export function StoreProvider({ children }: { children: ReactNode }) {
  const [stay, setStay, ready] = useStored<Stay>('hotel:stay', startStay)
  const [plan, setPlan] = useStored<Plan>('hotel:plan', {})
  const [sent, setSent] = useStored<Sent | null>('hotel:sent', null)
  const [said, say] = useState('')
  const value = useMemo<Store>(() => ({
    stay, plan, setPlan, sent, setSent, ready, said, say,
    set: (x) => {
      const next = { ...stay, ...x }
      setStay(next)
      // Activities on days that are no longer part of the stay fall away.
      if (x.from !== undefined || x.to !== undefined) { const days = next.to ? [...nightsOf(next), next.to] : []; if (next.to) setPlan(Object.fromEntries(Object.entries(plan).filter(([k]) => days.includes(k.split('|')[0])))) }
    },
    opt: (x) => setStay({ ...stay, opts: { ...stay.opts, ...x } }),
  }), [stay, setStay, plan, setPlan, sent, setSent, ready, said])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)!
