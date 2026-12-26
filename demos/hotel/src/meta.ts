import type { Meta } from '@shared/router'
const S = 'Kohra Terraces (demo)'
const pages: Record<string, Meta> = {
  '/': { title: `${S}: a small hill hotel you walk up to`, description: 'Demo website for a six room hotel on old terraced fields above Mukteshwar, Uttarakhand. Walk up from the gate to the ridge, from dawn fog to stars.' },
  '/rooms/': { title: `Rooms | ${S}`, description: 'Deodar, Burans and Himal compared: size, window, bath, the walk up and the price.' },
  '/room/': { title: `Set up your room | ${S}`, description: 'Choose the view, bed, heating, corner and meals, and watch the room change.' },
  '/dates/': { title: `Dates and price | ${S}`, description: 'A calendar with the price of every night, weekends and seasons included.' },
  '/days/': { title: `Things to do | ${S}`, description: 'Drag activities into the mornings, afternoons and evenings of your stay.' },
  '/stay/': { title: `Your stay | ${S}`, description: 'Room, dates, days and total on one page. A demo request, nothing is sent.' },
  '/here/': { title: `Getting here | ${S}`, description: 'By road, train or air, and what each month is like.' },
}
export const meta = (path: string): Meta => pages[path] ?? { title: `Page not found | ${S}`, description: 'This page does not exist.' }
