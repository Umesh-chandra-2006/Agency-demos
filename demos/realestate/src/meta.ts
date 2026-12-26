import type { Meta } from '@shared/router'
import { flatById, short, price } from './data'
const S = 'Khidki Residences (demo)'
const pages: Record<string, Meta> = {
  '/': { title: `${S}: pull out a floor and find your flat`, description: 'Demo website for a nine floor apartment building in Hyderabad. Pull a floor out, open a flat, and see its price, light and monthly payment.' },
  '/flats/': { title: `All flats | ${S}`, description: 'All 36 flats in a sortable list. Filter by bedrooms, price, floor and which way the balcony faces.' },
  '/emi/': { title: `Monthly payment | ${S}`, description: 'Work out the EMI for a flat with your own down payment, interest rate and years, with a yearly breakdown.' },
  '/compare/': { title: `Compare flats | ${S}`, description: 'Put up to three flats side by side: price, size, light and monthly payment.' },
  '/around/': { title: `Neighbourhood | ${S}`, description: 'What is near the building and roughly how long it takes to get there. Sample map and times.' },
  '/visit/': { title: `Book a site visit | ${S}`, description: 'Choose a day, a time and the flats you want to see. Demo website, nothing is sent.' },
}
export const meta = (path: string): Meta => {
  const m = /^\/flat\/(\w+)\/$/.exec(path), f = m && flatById(m[1])
  if (f) return { title: `Flat ${f.id}, ${f.beds} BHK on floor ${f.floor} | ${S}`, description: `${f.beds} BHK, ${f.sqft} sq ft carpet area, balcony facing ${f.balcony.toLowerCase()}, ${short(price(f).total)} all in. Sample prices on a demo website.` }
  return pages[path] ?? { title: `Page not found | ${S}`, description: 'This page does not exist.' }
}
