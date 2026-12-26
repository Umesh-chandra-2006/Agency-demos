import type { ReactNode } from 'react'

export type Zone = 'window' | 'fan' | 'kitchen'
export const zones: Record<Zone, string> = { window: 'By the window', fan: 'Under a fan', kitchen: 'Facing the kitchen' }
export type Table = { id: number; x: number; y: number; seats: number; zone: Zone; round?: boolean }
export const tables: Table[] = [
  { id: 1, x: 105, y: 130, seats: 2, zone: 'window', round: true },
  { id: 2, x: 105, y: 290, seats: 2, zone: 'window', round: true },
  { id: 3, x: 115, y: 470, seats: 4, zone: 'window' },
  { id: 4, x: 310, y: 130, seats: 4, zone: 'fan' },
  { id: 5, x: 310, y: 300, seats: 6, zone: 'fan' },
  { id: 6, x: 310, y: 480, seats: 4, zone: 'fan' },
  { id: 7, x: 540, y: 140, seats: 4, zone: 'kitchen' },
  { id: 8, x: 540, y: 310, seats: 8, zone: 'fan' },
  { id: 9, x: 545, y: 490, seats: 2, zone: 'fan', round: true },
  { id: 10, x: 745, y: 210, seats: 2, zone: 'kitchen', round: true },
  { id: 11, x: 760, y: 360, seats: 4, zone: 'kitchen' },
  { id: 12, x: 765, y: 510, seats: 6, zone: 'kitchen' },
]

/** Stool positions around a table, nearest pairs first. */
export function stools(t: Table) {
  if (t.round) return [[-56, 0], [56, 0]].slice(0, t.seats)
  const cols = t.seats / 2
  const w = cols * 46
  return Array.from({ length: cols }, (_, i) => i * 46 - w / 2 + 23).flatMap((x) => [[x, -52], [x, 52]])
}
export const halfWidth = (t: Table) => (t.round ? 34 : (t.seats / 2) * 23 + 6)

export function Room({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <svg viewBox="0 0 960 620" className="floor" role={label ? 'group' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect x="6" y="6" width="948" height="608" fill="#fff" stroke="#2B120C" strokeWidth="12" />
      {/* red oxide floor tiles near the counter */}
      <path d="M650 12h298v108H650z" fill="#B3161F" /><text x="799" y="75" textAnchor="middle" className="floor-word" fill="#fff">Kitchen</text>
      {[90, 250, 430].map((y) => <rect key={y} x="0" y={y} width="12" height="110" fill="#8FC7DE" />)}
      <path d="M420 608h110" stroke="#fff" strokeWidth="14" /><text x="475" y="590" textAnchor="middle" className="floor-small" fill="#2B120C">Door</text>
      {[[425, 215], [425, 400], [650, 420]].map(([x, y]) => (
        <g key={x + '-' + y} className="fan" stroke="#BCC6CA" strokeWidth="9" strokeLinecap="round" style={{ transformOrigin: `${x}px ${y}px` }}><path d={`M${x} ${y}v-40M${x} ${y}l35 20M${x} ${y}l-35 20`} /></g>
      ))}
      {children}
    </svg>
  )
}
export const TableShape = ({ t, sit = 0 }: { t: Table; sit?: number }) => (
  <g transform={`translate(${t.x} ${t.y})`}>
    {stools(t).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="15" className={i < sit ? 'stool sat' : 'stool'} />)}
    {t.round ? <circle r="34" className="top" /> : <rect x={-halfWidth(t)} y="-32" width={halfWidth(t) * 2} height="64" rx="7" className="top" />}
    <text y="10" textAnchor="middle" className="floor-word">{t.id}</text>
  </g>
)
export const FloorArt = () => <Room>{tables.map((t) => <TableShape key={t.id} t={t} sit={[2, 5, 8, 10].includes(t.id) ? t.seats : 0} />)}</Room>
