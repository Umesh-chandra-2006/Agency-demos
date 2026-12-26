import type { ReactNode } from 'react'
import { useStore } from './store'
import type { Flat, Status } from './data'
import { statusName } from './data'

export const Mark = () => (
  <svg viewBox="0 0 36 28" width="36" height="28" aria-hidden="true"><path d="M12 3h12v22H12z" className="mark-pane" /><path d="M12 3 2 6v22l10-3zM24 3l10 3v22l-10-3z" className="mark-leaf" /></svg>
)
export const StatusTag = ({ s }: { s: Status }) => <span className="tag" data-s={s}><svg viewBox="0 0 10 14" width="10" height="14" aria-hidden="true"><path d="M1 1h8v12H1z" />{s === 'held' && <path d="M1 7h8v6H1z" className="half" />}</svg>{statusName[s]}</span>

export function CompareButton({ f, plain }: { f: Flat; plain?: boolean }) {
  const { picks, toggle } = useStore()
  const on = picks.includes(f.id)
  return <button type="button" className={plain ? 'text-btn' : 'btn btn-line'} aria-pressed={on} onClick={() => toggle(f.id)}>{on ? 'Comparing' : 'Compare'}<span className="sr-only"> flat {f.id}</span></button>
}
export const Head = ({ title, children }: { title: string; children?: ReactNode }) => <div className="page-head"><div className="wrap"><h1>{title}</h1>{children}</div></div>
