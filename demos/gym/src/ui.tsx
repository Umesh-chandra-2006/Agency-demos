import type { ReactNode } from 'react'
import { FlatBar } from './Bar'
import { plateOf } from './data'
import type { PlateId } from './data'
import { useStore } from './store'

/** A plate seen from the front. Size follows the real plate. */
export const Disc = ({ id, label = true }: { id: PlateId; label?: boolean }) => {
  const p = plateOf(id)
  return (
    <svg className="disc" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="49" fill={p.hex} /><circle cx="50" cy="50" r="42" fill="none" stroke={p.ink} strokeOpacity=".28" strokeWidth="2" />
      <circle cx="50" cy="50" r="12" fill="#C9CFD2" /><circle cx="50" cy="50" r="5.500" fill="#4C5359" />
      {label && <><text x="50" y="27" className="disc-kg" fill={p.ink}>{p.kg}</text><text x="50" y="27" className="disc-kg" fill={p.ink} transform="rotate(180 50 50)">{p.kg}</text></>}
    </svg>
  )
}
export function Head({ title, children, wide }: { title: string; children?: ReactNode; wide?: number }) {
  const { plan } = useStore()
  return <div className="page-head"><div className="wrap"><h1 style={{ '--wdth': `${wide ?? 88}%` } as React.CSSProperties}>{title}</h1>{children}</div><FlatBar plan={plan} /></div>
}
