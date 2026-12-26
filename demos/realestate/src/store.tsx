import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useStored } from '@shared/hooks'

type Store = { night: boolean; setNight: (v: boolean) => void; picks: string[]; toggle: (id: string) => void; clear: () => void; note: string }
const Ctx = createContext<Store | null>(null)
export function StoreProvider({ children }: { children: ReactNode }) {
  const [night, setNight] = useStored('realestate:night', false)
  const [picks, setPicks] = useStored<string[]>('realestate:compare', [])
  const [note, setNote] = useState('')
  const value = useMemo<Store>(() => ({
    night, setNight, picks, note,
    toggle: (id) => {
      if (picks.includes(id)) { setPicks(picks.filter((x) => x !== id)); setNote(`${id} taken off the comparison.`) }
      else if (picks.length >= 3) setNote(`You are already comparing three flats. Take one off to add ${id}.`)
      else { setPicks([...picks, id]); setNote(`${id} added to the comparison.`) }
    },
    clear: () => { setPicks([]); setNote('Comparison cleared.') },
  }), [night, picks, note, setNight, setPicks])
  return <Ctx.Provider value={value}><div className="site" data-night={night || undefined}>{children}</div></Ctx.Provider>
}
export const useStore = () => useContext(Ctx)!
