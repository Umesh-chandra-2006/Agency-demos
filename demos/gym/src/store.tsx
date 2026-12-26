import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { useStored } from '@shared/hooks'
import { startPlan } from './data'
import type { Plan, Session } from './data'

export type Trial = { goal: string; session: string; date: string; name: string }
type Store = { plan: Plan; setPlan: (p: Plan) => void; wait: string[]; toggleWait: (s: Session) => void; trial: Trial | null; setTrial: (t: Trial | null) => void; ready: boolean; leftIn: (s: Session) => number; said: string }
const Ctx = createContext<Store | null>(null)
export function StoreProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useStored<Plan>('gym:plan', startPlan)
  const [wait, setWait] = useStored<string[]>('gym:wait', [])
  const [trial, setTrial, ready] = useStored<Trial | null>('gym:trial', null)
  const [said, say] = useState('')
  const [demo] = useDemoState('gym')
  const value = useMemo<Store>(() => ({
    plan, setPlan, wait, trial, setTrial, ready, said,
    toggleWait: (s) => { const on = wait.includes(s.id); setWait(on ? wait.filter((x) => x !== s.id) : [...wait, s.id]); say(on ? `You left the waitlist for ${s.name}.` : `You are on the waitlist for ${s.name}.`) },
    leftIn: (s) => (demo === 'full' ? 0 : s.left),
  }), [plan, setPlan, wait, setWait, trial, setTrial, ready, said, demo])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)!
