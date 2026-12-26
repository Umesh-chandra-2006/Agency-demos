import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useDemoState } from '@shared/DemoBar'
import { useStored } from '@shared/hooks'
import { byId, priceOf } from './data'
import type { ColourId, FabricId, Piece } from './data'

export type Line = { key: string; id: string; colour: ColourId; fabric?: FabricId; size?: string; qty: number }
export type Outfit = { key: string; name: string; top: string; bottom: string; drape: string; jewel: string; colours: Record<string, ColourId> }
type Store = {
  bag: Line[]; ready: boolean; add: (items: Omit<Line, 'key' | 'qty'>[]) => void; qty: (key: string, n: number) => void; empty: () => void; total: number; count: number
  wish: string[]; toggleWish: (id: string) => void; outfits: Outfit[]; saveOutfit: (o: Outfit) => void; dropOutfit: (key: string) => void
  size: string; setSize: (s: string) => void; soldOut: (p: Piece, size: string) => boolean; said: string; say: (s: string) => void
}
const Ctx = createContext<Store | null>(null)
export function StoreProvider({ children }: { children: ReactNode }) {
  const [bag, setBag, ready] = useStored<Line[]>('boutique:bag', [])
  const [wish, setWish] = useStored<string[]>('boutique:wish', [])
  const [outfits, setOutfits] = useStored<Outfit[]>('boutique:outfits', [])
  const [size, setSize] = useStored('boutique:size', '')
  const [said, say] = useState('')
  const [demo] = useDemoState('boutique')
  const value = useMemo<Store>(() => ({
    bag, ready, wish, outfits, size, setSize, said, say,
    add: (items) => {
      const next = [...bag]
      for (const l of items) {
        const key = [l.id, l.colour, l.fabric, l.size].join('-'), at = next.findIndex((x) => x.key === key)
        if (at < 0) next.push({ ...l, key, qty: 1 })
        else next[at] = { ...next[at], qty: Math.min(9, next[at].qty + 1) }
      }
      setBag(next)
      say(items.length === 1 ? `${byId(items[0].id)!.name} is in your bag.` : `${items.length} pieces are in your bag.`)
    },
    qty: (key, n) => setBag(n < 1 ? bag.filter((x) => x.key !== key) : bag.map((x) => (x.key === key ? { ...x, qty: Math.min(9, n) } : x))),
    empty: () => setBag([]),
    total: bag.reduce((s, l) => s + (byId(l.id) ? priceOf(byId(l.id)!, l.fabric) * l.qty : 0), 0),
    count: bag.reduce((s, l) => s + l.qty, 0),
    toggleWish: (id) => { const on = wish.includes(id); setWish(on ? wish.filter((x) => x !== id) : [...wish, id]); say(on ? `${byId(id)!.name} taken off your wishlist.` : `${byId(id)!.name} saved to your wishlist.`) },
    saveOutfit: (o) => { setOutfits([o, ...outfits.filter((x) => x.key !== o.key)].slice(0, 6)); say(`${o.name} saved.`) },
    dropOutfit: (key) => { setOutfits(outfits.filter((x) => x.key !== key)); say('Outfit removed.') },
    soldOut: (p, s) => p.gone.includes(s) || (demo === 'soldout' && s !== 'M'),
  }), [bag, ready, wish, outfits, size, said, demo, setBag, setWish, setOutfits, setSize])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)!
