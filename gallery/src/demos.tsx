import type { ReactNode } from 'react'
import { ClinicPeek } from './peeks/Clinic'

export type Demo = { id: string; name: string; kind: string; line: string; try: string; className: string; peek: ReactNode }

/** Finished demos only, in the order they appear. */
export const demos: Demo[] = [
  {
    id: 'clinic',
    name: 'Sevanthi Street Clinic',
    kind: 'Clinic, Coimbatore',
    line: 'Patients tap where it hurts, meet the right doctor and book a free slot.',
    try: 'Tap the figure',
    className: 'band-clinic',
    peek: <ClinicPeek />,
  },
]
