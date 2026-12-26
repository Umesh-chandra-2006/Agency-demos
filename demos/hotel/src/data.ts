import { seeded } from '@shared/hooks'

export type RoomId = 'deodar' | 'burans' | 'himal'
export type View = 'forest' | 'valley' | 'snow'
export type Room = { bed: 'double' | 'twin'; view: View; heat: 'oil' | 'blanket' | 'stove'; corner: 'desk' | 'chair'; meals: 'breakfast' | 'half' | 'all' }
export const rooms: Record<RoomId, { name: string; base: number; sleeps: number; size: string; line: string; views: View[]; bath: string; walk: string; count: number }> = {
  deodar: { name: 'Deodar', base: 6400, sleeps: 2, size: '22 sq m', line: 'The small one, in the trees. Woodpeckers at seven.', views: ['forest', 'valley'], bath: 'Shower', walk: '4 minutes from the gate', count: 3 },
  burans: { name: 'Burans', base: 8200, sleeps: 3, size: '30 sq m', line: 'A corner room with a balcony over the orchard.', views: ['valley', 'forest', 'snow'], bath: 'Shower and bucket', walk: '6 minutes from the gate', count: 2 },
  himal: { name: 'Himal', base: 11500, sleeps: 4, size: '44 sq m', line: 'Top terrace, two rooms, first sun.', views: ['snow', 'valley'], bath: 'Shower and tub', walk: '9 minutes, the last 2 are steep', count: 1 },
}
export const roomIds = Object.keys(rooms) as RoomId[]
export const views: Record<View, { name: string; add: number }> = { forest: { name: 'Cedar forest', add: 0 }, valley: { name: 'Valley and terraces', add: 700 }, snow: { name: 'Snow line', add: 1800 } }
export const heats = { oil: { name: 'Oil heater', add: 0, note: 'Quiet, slow, steady.' }, blanket: { name: 'Electric blanket', add: 150, note: 'Warm bed, cold nose.' }, stove: { name: 'Bukhari wood stove', add: 500, note: 'We light it at six.' } }
export const meals = { breakfast: { name: 'Breakfast', add: 0, note: 'Always included.' }, half: { name: 'Breakfast and dinner', add: 900, note: 'For each person, each night.' }, all: { name: 'All meals', add: 1600, note: 'Lunch too, and evening chai with pakoras.' } }
export const corners = { desk: { name: 'Desk', note: 'By the window, with a lamp and decent Wi-Fi.' }, chair: { name: 'Reading chair', note: 'With a footstool and no Wi-Fi guilt.' } }
export const beds = { double: { name: 'One double bed' }, twin: { name: 'Two single beds' } }

export type Stay = { room: RoomId; opts: Room; from: string; to: string; guests: number }
export const startStay: Stay = { room: 'burans', opts: { bed: 'double', view: 'valley', heat: 'oil', corner: 'chair', meals: 'breakfast' }, from: '', to: '', guests: 2 }

// Dates are plain YYYY-MM-DD strings in local time.
export const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const day = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const add = (k: string, n: number) => { const d = day(k); d.setDate(d.getDate() + n); return key(d) }
export const nightsOf = (s: Pick<Stay, 'from' | 'to'>) => { const out: string[] = []; if (s.from && s.to) for (let k = s.from; k < s.to && out.length < 40; k = add(k, 1)) out.push(k); return out }
export const nice = (k: string, o: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) => day(k).toLocaleDateString('en-IN', o)

type Season = { name: string; by: number; min: number }
export function season(k: string): Season {
  const [, m, d] = k.split('-').map(Number)
  if ((m === 12 && d >= 20) || (m === 1 && d <= 5)) return { name: 'New Year', by: 0.4, min: 3 }
  if (m === 5 || m === 6) return { name: 'Summer holidays', by: 0.25, min: 2 }
  if (m === 7 || m === 8) return { name: 'Monsoon', by: -0.2, min: 1 }
  if (m === 10 || m === 11) return { name: 'Clear skies', by: 0.15, min: 2 }
  return { name: 'Quiet season', by: 0, min: 1 }
}
export const weekend = (k: string) => [5, 6].includes(day(k).getDay())
export const soldOut = (room: RoomId, k: string) => seeded(`${room}-${k}`)() < (weekend(k) ? 0.24 : 0.07)
const ten = (n: number) => Math.round(n / 10) * 10
export const nightly = (s: Stay) => rooms[s.room].base + viewAdd(s.room, s.opts.view) + heats[s.opts.heat].add
/** The first view of a room is in its price. A better one costs the difference. */
export const viewAdd = (room: RoomId, v: View) => Math.max(0, views[v].add - views[rooms[room].views[0]].add)
/** One night's price for the room as set up, without meals. */
export const rate = (s: Stay, k: string) => ten(nightly(s) * (1 + season(k).by) * (weekend(k) ? 1.2 : 1))
export const minStay = (ns: string[]) => Math.max(1, ...ns.map((k) => season(k).min), ns.some((k) => day(k).getDay() === 6) ? 2 : 1)
export function price(s: Stay) {
  const ns = nightsOf(s), stay = ns.reduce((t, k) => t + rate(s, k), 0), food = meals[s.opts.meals].add * s.guests * ns.length, tax = ten((stay + food) * 0.12)
  return { ns, stay, food, tax, total: stay + food + tax }
}
/** What is wrong with these dates, in words, or an empty string. */
export function trouble(s: Stay) {
  const ns = nightsOf(s)
  if (!ns.length) return ''
  const gone = ns.filter((k) => soldOut(s.room, k))
  if (gone.length) return `${rooms[s.room].name} is taken on ${gone.map((k) => nice(k, { day: 'numeric', month: 'short' })).join(' and ')}.`
  const min = minStay(ns)
  if (ns.length < min) return season(ns[0]).min >= min ? `${season(ns[0]).name} needs at least ${min} nights.` : `Saturdays need at least ${min} nights.`
  return ''
}

export type Slot = 'am' | 'pm' | 'eve'
export const slots: Record<Slot, string> = { am: 'Morning', pm: 'Afternoon', eve: 'Evening' }
export const slotIds = Object.keys(slots) as Slot[]
export type Thing = { id: string; name: string; hours: string; price: number; slots: Slot[]; takes?: number; months?: number[]; when?: string; note: string; icon: string }
export const things: Thing[] = [
  { id: 'apples', name: 'Pick apples', hours: '2 hours', price: 0, slots: ['am', 'pm'], months: [7, 8, 9], when: 'July to September', note: 'Keep what you pick.', icon: 'apple' },
  { id: 'cook', name: 'Cook with Hema', hours: '3 hours', price: 700, slots: ['am', 'pm'], note: 'You make lunch or dinner, then eat it.', icon: 'pot' },
  { id: 'ridge', name: 'Ridge walk to the temple', hours: '6 hours', price: 1200, slots: ['am'], takes: 2, note: 'Takes the morning and the afternoon. Packed lunch.', icon: 'boot' },
  { id: 'birds', name: 'Birds before breakfast', hours: '2 hours', price: 500, slots: ['am'], note: 'Binoculars included. Leaves at 5:45.', icon: 'bird' },
  { id: 'burans', name: 'Rhododendron walk', hours: '3 hours', price: 600, slots: ['am', 'pm'], months: [3, 4], when: 'March and April', note: 'The hill turns red for five weeks.', icon: 'flower' },
  { id: 'wool', name: 'Spin some wool', hours: '2 hours', price: 450, slots: ['pm'], note: 'With the women of the village cooperative.', icon: 'wool' },
  { id: 'nap', name: 'Do nothing', hours: 'As long as you like', price: 0, slots: ['am', 'pm', 'eve'], note: 'Our most booked activity.', icon: 'hammock' },
  { id: 'stars', name: 'Stars by the fire', hours: '2 hours', price: 400, slots: ['eve'], months: [1, 2, 3, 4, 5, 10, 11, 12], when: 'October to May', note: 'Telescope, blankets and a lot of cloud luck.', icon: 'star' },
  { id: 'dinner', name: 'Songs after dinner', hours: '1 hour', price: 0, slots: ['eve'], note: 'Bring one. Everybody has to.', icon: 'drum' },
]
/** For use inside a sentence. Names in it keep their capitals. */
export const inText = (t: Thing) => t.name[0].toLowerCase() + t.name.slice(1)
export const thing = (id: string) => things.find((t) => t.id === id)
/** Plan keys are date|slot. A long activity also fills the next slot with a + in front of its id. */
export type Plan = Record<string, string>
export function canPut(t: Thing, date: string, slot: Slot, plan: Plan) {
  if (!t.slots.includes(slot)) return `${t.name} only runs in the ${t.slots.map((s) => slots[s].toLowerCase()).join(' or ')}.`
  if (t.months && !t.months.includes(day(date).getMonth() + 1)) return `${t.name} is out of season. It runs ${t.when}.`
  if (t.takes === 2) { const next = plan[`${date}|pm`]; if (next && next !== '+' + t.id) return `${t.name} needs the whole day, and ${inText(thing(next.replace('+', ''))!)} is already in the afternoon.` }
  const there = plan[`${date}|${slot}`]
  if (there?.startsWith('+')) return `${thing(there.slice(1))!.name} already fills that afternoon.`
  if (Object.entries(plan).some(([k, v]) => v === t.id && k !== `${date}|${slot}`) && t.id !== 'nap') return `${t.name} is already in your stay once.`
  return ''
}
export function put(t: Thing, date: string, slot: Slot, plan: Plan): Plan {
  const next = clear(date, slot, plan); next[`${date}|${slot}`] = t.id
  if (t.takes === 2) next[`${date}|pm`] = '+' + t.id
  return next
}
export function clear(date: string, slot: Slot, plan: Plan): Plan {
  const next = { ...plan }, was = next[`${date}|${slot}`]
  delete next[`${date}|${slot}`]
  if (was && thing(was)?.takes === 2) delete next[`${date}|pm`]
  if (was?.startsWith('+')) delete next[`${date}|am`]
  return next
}
export const planCost = (plan: Plan, guests: number) => Object.values(plan).reduce((s, id) => s + (id[0] === '+' ? 0 : (thing(id)?.price ?? 0) * guests), 0)

/** High and low in °C, wet days, and what the month is for. Rounded sample figures for a hill town at this height. */
export const months: [string, number, number, number, string][] = [
  ['Jan', 10, 1, 4, 'Snow on the roof, some mornings. Take the stove.'], ['Feb', 12, 3, 5, 'Cold and bright. Few people.'], ['Mar', 17, 7, 5, 'Rhododendrons start.'], ['Apr', 22, 11, 5, 'The red month. Light jacket in the evening.'],
  ['May', 25, 14, 7, 'Escape from the plains. Book early.'], ['Jun', 25, 16, 12, 'Apricots, then the first rain.'], ['Jul', 22, 16, 21, 'Rain most days, fog all day. Cheap and green.'], ['Aug', 22, 16, 21, 'As July, with apples. Roads can close for a few hours.'],
  ['Sep', 21, 14, 12, 'The rain thins out. Last apples.'], ['Oct', 19, 10, 3, 'Clearest snow views of the year.'], ['Nov', 16, 6, 1, 'Dry, sharp and very starry.'], ['Dec', 12, 3, 2, 'Fires from five in the evening.'],
]
