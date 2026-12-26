import { plans } from './plan'
import type { Letter } from './plan'

export type Status = 'free' | 'held' | 'sold'
export type Flat = { id: string; floor: number; letter: Letter; beds: 2 | 3; status: Status; sqft: number; balcony: 'East' | 'West'; corner: string; rate: number }

const board: Record<number, string> = { 9: 'ffhs', 8: 'fsff', 7: 'sffh', 6: 'fhsf', 5: 'ssss', 4: 'fsfs', 3: 'ssss', 2: 'hfsf', 1: 'sffs' }
const st: Record<string, Status> = { f: 'free', h: 'held', s: 'sold' }
const corners: Record<Letter, string> = { A: 'North east', B: 'North west', C: 'South west', D: 'South east' }
export const floors = [9, 8, 7, 6, 5, 4, 3, 2, 1]
export const SQFT = 10.7639

export const flats: Flat[] = floors.flatMap((floor) =>
  (['A', 'B', 'C', 'D'] as Letter[]).map((letter, i): Flat => {
    const east = letter === 'A' || letter === 'D'
    const p = plans[letter]
    return {
      id: `${floor}${letter}`, floor, letter, beds: east ? 3 : 2, status: st[board[floor][i]], sqft: Math.round(p.w * p.h * SQFT),
      balcony: east ? 'East' : 'West', corner: corners[letter], rate: 10800 + (floor - 1) * 120 + (east ? 250 : 0),
    }
  }),
)
export const flatById = (id: string) => flats.find((f) => f.id === id.toUpperCase())
export const onFloor = (n: number) => flats.filter((f) => f.floor === n)
export const freeOn = (n: number) => onFloor(n).filter((f) => f.status === 'free').length
export const statusName: Record<Status, string> = { free: 'Free', held: 'On hold', sold: 'Sold' }

/** Sample price rules. Every part is shown to the visitor. */
export function price(f: Flat) {
  const home = Math.round((f.sqft * f.rate) / 1000) * 1000
  const parking = f.beds === 3 ? 700000 : 400000
  const club = 250000
  const gst = Math.round((home + parking + club) * 0.05)
  const duty = Math.round((home + parking + club) * 0.075)
  const agreement = home + parking + club
  return { home, parking, club, agreement, gst, duty, total: agreement + gst + duty }
}
export function emi(loan: number, rate: number, years: number) {
  const m = rate / 1200, n = years * 12
  return m === 0 ? loan / n : (loan * m * (1 + m) ** n) / ((1 + m) ** n - 1)
}
/** 1.34 crore or 85.5 lakh, the way prices are said aloud. */
export const short = (n: number) => (n >= 9_995_000 ? `₹${(n / 1e7).toFixed(2)} crore` : `₹${(n / 1e5).toFixed(1).replace(/\.0$/, '')} lakh`)
export const shortest = (n: number) => (n >= 9_995_000 ? `₹${(n / 1e7).toFixed(2)} Cr` : `₹${Math.round(n / 1e5)} L`)
export const SAMPLE_RATE = 8.5
export const monthly = (f: Flat) => emi(price(f).agreement * 0.75, SAMPLE_RATE, 20)

export type Place = { id: string; name: string; what: string; x: number; y: number; walk?: number; drive: number; km: number }
export const places: Place[] = [
  { id: 'metro', name: 'Metro station', what: 'The nearest entrance, with a feeder auto stand outside.', x: 610, y: 150, walk: 14, drive: 5, km: 1.1 },
  { id: 'school', name: 'School, nursery to class 12', what: 'A back lane avoids the main road on the school run.', x: 235, y: 170, walk: 9, drive: 4, km: 0.7 },
  { id: 'hospital', name: 'Hospital with 24 hour casualty', what: 'Straight down the main road, no U-turn needed.', x: 700, y: 395, drive: 8, km: 2.9 },
  { id: 'lake', name: 'Lake walking path', what: 'A 2 km loop. Busiest before 7 in the morning.', x: 130, y: 420, walk: 12, drive: 5, km: 0.9 },
  { id: 'market', name: 'Vegetable market', what: 'Open every day, largest on Thursday evenings.', x: 355, y: 415, walk: 5, drive: 3, km: 0.4 },
  { id: 'office', name: 'Office district', what: 'Allow 35 minutes between 9 and 10:30 in the morning.', x: 735, y: 70, drive: 18, km: 6.2 },
]
