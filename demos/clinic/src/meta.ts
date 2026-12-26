import type { Meta } from '@shared/router'
import { doctorById } from './data'

const S = 'Sevanthi Street Clinic (demo)'
export function meta(path: string): Meta {
  const doc = path.match(/^\/doctors\/(.+)\/$/)
  const d = doc && doctorById(doc[1])
  if (d) return { title: `${d.name}, ${d.role} | ${S}`, description: `What ${d.name} treats, languages spoken and this week's free slots at Sevanthi Street Clinic, a demo website.` }
  const pages: Record<string, Meta> = {
    '/': { title: `${S}: tap where it hurts, find the right doctor`, description: 'Demo website for a neighbourhood clinic in Coimbatore. Tap where it hurts, meet the right doctor and book a free slot.' },
    '/doctors/': { title: `Doctors | ${S}`, description: 'Find a doctor by body area, language and day. Demo website with sample doctors.' },
    '/treatments/': { title: `Treatments and prices | ${S}`, description: 'What happens in each treatment, how long it takes, what it costs and how to look after yourself later.' },
    '/book/': { title: `Book a visit | ${S}`, description: 'Pick a reason, a doctor and a free slot. This is a demo, so nothing you enter is sent.' },
    '/visit/': { title: `Timings and directions | ${S}`, description: 'Clinic timings, directions and what to bring. Demo website with a sample address.' },
  }
  return pages[path] ?? { title: `Page not found | ${S}`, description: 'This page does not exist.' }
}
