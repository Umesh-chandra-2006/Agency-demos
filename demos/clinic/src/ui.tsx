import type { ReactNode } from 'react'
import { Link } from '@shared/router'
import { clock, dayName } from './data'
import type { Doctor, Slot, Treatment } from './data'

const paths = {
  phone: 'M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevron: 'M6 9l6 6 6-6',
  back: 'M15 5l-7 7 7 7',
  turn: 'M4 12a8 4 0 1 0 8-4M12 8l3-3M12 8l3 3',
  close: 'M6 6l12 12M18 6L6 18',
}
export const Icon = ({ name, size = 22 }: { name: keyof typeof paths; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <path d={paths[name]} />
  </svg>
)

export const Flower = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} fill="currentColor" aria-hidden="true">
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x="28" y="4" width="8" height="24" rx="4" transform={`rotate(${i * 36} 32 32)`} />
    ))}
  </svg>
)

/** Rooms are how patients find people here, so the room plate stands in for a photo. */
export const Room = ({ doc, big }: { doc: Doctor; big?: boolean }) => (
  <span className={`room ${big ? 'room-big' : ''}`}>
    <span>Room</span> <b>{doc.room}</b>
  </span>
)

export const bookUrl = (doc: Doctor, slot?: Slot, area?: string | null) =>
  `/book/?${new URLSearchParams({ ...(area ? { area } : {}), doctor: doc.id, ...(slot ? { slot: slot.id, step: 'details' } : { step: 'time' }) })}`

export function SlotLinks({ slots, doc, area, ready }: { slots: Slot[]; doc: Doctor; area?: string | null; ready: boolean }) {
  if (!ready) return <div className="flex gap-2" aria-label="Checking free slots">{[0, 1, 2].map((i) => <span key={i} className="slot slot-wait" />)}</div>
  if (!slots.length) return <p>No free slots in the next two weeks.</p>
  return (
    <ul className="flex flex-wrap gap-2">
      {slots.map((s) => (
        <li key={s.id}>
          <Link to={bookUrl(doc, s, area)} className="slot">
            <span className="sr-only">Book </span>
            <small>{dayName(s.time)}</small>
            {clock(s.time)}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** For severe or sudden symptoms. Says what to do and never names a condition. */
export const Urgent = () => (
  <div className="urgent" data-urgent>
    <p><b>For severe or sudden symptoms, call 112 now.</b> Please do not wait for an appointment.</p>
    <a href="tel:112" className="btn btn-ink">
      <Icon name="phone" /> Call 112
    </a>
  </div>
)

export const Strip = ({ t }: { t: Treatment }) => {
  const total = t.steps.reduce((n, s) => n + s.minutes, 0)
  return (
    <ol className="strip" aria-label={`${total} minutes in all`}>
      {t.steps.map((s) => (
        <li key={s.label} style={{ flexGrow: s.minutes }}>
          <b>{s.minutes} min</b>
          <span>{s.label}</span>
        </li>
      ))}
    </ol>
  )
}

export const Page = ({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) => (
  <main id="main" className="wrap pt-8 pb-20 md:pt-14">
    <h1 className="h1">{title}</h1>
    {lead && <p className="lead mt-4">{lead}</p>}
    {children}
  </main>
)
