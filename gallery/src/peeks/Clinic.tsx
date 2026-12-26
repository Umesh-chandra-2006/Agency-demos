import { useState } from 'react'
import { areaById, doctorById } from '../../../demos/clinic/src/data'
import type { AreaId } from '../../../demos/clinic/src/data'
import { front } from '../../../demos/clinic/src/figure'

/** The waist-up part of the clinic's body map. */
export function ClinicPeek() {
  const [area, setArea] = useState<AreaId>('shoulder')
  const a = areaById(area)!
  const d = doctorById(a.doctors[0])!
  return (
    <div className="peek-clinic">
      <svg viewBox="30 0 260 440" role="group" aria-label="Body">
        {front.filter((p) => p.y < 430).map((p) => (
          <path
            key={p.id}
            d={p.d}
            role="button"
            tabIndex={0}
            aria-label={areaById(p.id)!.label}
            aria-pressed={p.id === area}
            onClick={() => setArea(p.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setArea(p.id))}
          />
        ))}
      </svg>
      <div className="peek-clinic-card" aria-live="polite">
        <b>{a.label}</b>
        {a.urgent && <p className="peek-clinic-urgent">For severe or sudden symptoms, call 112 now.</p>}
        <p>{d.name}, {d.role.toLowerCase()}, room {d.room}</p>
      </div>
    </div>
  )
}
