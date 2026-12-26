import type { Meta } from '@shared/router'
import { byId, fabrics, kinds } from './data'
const S = 'Ulta Pallu (demo)'
const pages: Record<string, Meta> = {
  '/': { title: `${S}: occasionwear you can throw around`, description: 'Demo website for an occasionwear boutique in Jaipur. Throw the lookbook photos, change the fabric of a lehenga and build an outfit.' },
  '/shop/': { title: `Shop | ${S}`, description: 'Lehengas, saris, shararas, blouses, kurtas, dupattas and jewellery. Filter by piece, fabric, colour and price.' },
  '/outfit/': { title: `Build an outfit | ${S}`, description: 'Put a top, a bottom, a dupatta or sari and jewellery together, see the total and save it.' },
  '/size/': { title: `Find your size | ${S}`, description: 'Three measurements in inches or centimetres, how you like it to fit, and a size with the reason.' },
  '/wishlist/': { title: `Wishlist | ${S}`, description: 'Pieces and outfits you saved on this device.' },
  '/bag/': { title: `Your bag | ${S}`, description: 'Your bag and a demo checkout. Nothing is sent or charged.' },
}
export const meta = (path: string): Meta => {
  const m = /^\/piece\/([\w-]+)\/$/.exec(path), p = m && byId(m[1])
  if (p) return { title: `${p.name}, ${kinds[p.kind].toLowerCase()} | ${S}`, description: `${p.line} ${p.fabrics.length ? 'In ' + p.fabrics.map((f) => fabrics[f].name.toLowerCase()).join(', ') + '. ' : ''}Sample product on a demo website.` }
  return pages[path] ?? { title: `Page not found | ${S}`, description: 'This page does not exist.' }
}
