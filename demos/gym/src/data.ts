export type Type = 'strength' | 'engine' | 'lifting' | 'mobility'
export type Plan = { types: Type[]; coach: 'none' | 'monthly' | 'weekly'; hours: 'day' | 'all'; months: 1 | 3 | 12 }
export type PlateId = Type | 'coach1' | 'coach2' | 'hours'
export type Plate = { id: PlateId; kg: number; name: string; hex: string; ink: string; r: number; t: number }

/** Real competition sizes in metres. Biggest goes on first, so the order is fixed. */
export const plates: Plate[] = [
  { id: 'strength', kg: 25, name: 'Strength', hex: '#C8202B', ink: '#FFFFFF', r: 0.225, t: 0.067 },
  { id: 'engine', kg: 20, name: 'Engine', hex: '#1C4FB4', ink: '#FFFFFF', r: 0.225, t: 0.057 },
  { id: 'lifting', kg: 15, name: 'Lifting', hex: '#F4C400', ink: '#17191C', r: 0.225, t: 0.045 },
  { id: 'mobility', kg: 10, name: 'Mobility', hex: '#14773A', ink: '#FFFFFF', r: 0.225, t: 0.035 },
  { id: 'coach1', kg: 5, name: 'Coaching', hex: '#F4F5F5', ink: '#17191C', r: 0.125, t: 0.029 },
  { id: 'coach2', kg: 5, name: 'Coaching', hex: '#F4F5F5', ink: '#17191C', r: 0.125, t: 0.029 },
  { id: 'hours', kg: 2.5, name: 'All hours', hex: '#17191C', ink: '#FFFFFF', r: 0.1, t: 0.022 },
]
export const plateOf = (id: PlateId) => plates.find((p) => p.id === id)!
export const startPlan: Plan = { types: ['strength', 'mobility'], coach: 'none', hours: 'day', months: 1 }

export const types: Record<Type, { price: number; line: string; what: string }> = {
  strength: { price: 900, line: 'Squat, press, pull. Add a little every week.', what: 'Slow heavy lifts in groups of up to 12, three people to a rack.' },
  engine: { price: 800, line: 'Sleds, rowers, ropes and a lot of breathing.', what: 'Forty minutes of intervals. You set the load, the clock sets the rest.' },
  lifting: { price: 1100, line: 'Snatch, and clean and jerk, from a broomstick up.', what: 'Technique first, in groups of up to 8, on wooden platforms.' },
  mobility: { price: 500, line: 'Hips, shoulders and backs that sit at desks.', what: 'Long holds and slow control on the mat. No flexibility needed.' },
}
export const typeIds = Object.keys(types) as Type[]
export const BAR = 1200
export const coachAdd = { none: 0, monthly: 700, weekly: 2800 }
export const cut = { 1: 0, 3: 0.08, 12: 0.2 }
export const barKg = (p: Plan) => 20 + 2 * onBar(p).reduce((s, id) => s + plateOf(id).kg, 0)
export const onBar = (p: Plan): PlateId[] => plates.map((x) => x.id).filter((id) => p.types.includes(id as Type) || (id === 'coach1' && p.coach !== 'none') || (id === 'coach2' && p.coach === 'weekly') || (id === 'hours' && p.hours === 'all'))
export const listPrice = (p: Plan) => BAR + p.types.reduce((s, t) => s + types[t].price, 0) + coachAdd[p.coach] + (p.hours === 'all' ? 400 : 0)
export const monthly = (p: Plan) => Math.round((listPrice(p) * (1 - cut[p.months])) / 10) * 10
/** 0 for an empty bar, 1 for everything on it. Headings use it for their width. */
export const load = (p: Plan) => (barKg(p) - 20) / 165

export const coaches = ['Tejas', 'Rukhsar', 'Omkar', 'Lavanya']
export type Session = { id: string; day: number; time: string; mins: number; name: string; type: Type; level: 'new' | 'any' | 'regular'; coach: string; cap: number; left: number }
export const levels = { new: 'Good for a first class', any: 'All levels', regular: 'Regulars' }
const kinds: Record<string, [string, Type, Session['level'], number, number]> = {
  squat: ['Squat Club', 'strength', 'any', 60, 12], first: ['First Barbell', 'strength', 'new', 60, 10], pull: ['Deadlift Day', 'strength', 'regular', 60, 12],
  engine: ['Engine', 'engine', 'any', 40, 16], sled: ['Sled and Row', 'engine', 'new', 40, 14], hard: ['Long Engine', 'engine', 'regular', 60, 14],
  stick: ['Broomstick Snatch', 'lifting', 'new', 75, 8], clean: ['Clean and Jerk', 'lifting', 'regular', 75, 8],
  hips: ['Hips and Shoulders', 'mobility', 'any', 45, 16], desk: ['Desk Back', 'mobility', 'new', 45, 16],
}
const week = [
  '06:00 squat 0 3|07:15 sled 1 6|09:30 desk 3 9|17:30 first 0 4|18:45 engine 1 0|20:00 clean 2 2',
  '06:00 engine 1 5|07:15 stick 2 3|10:00 first 3 6|18:00 hips 3 7|19:15 squat 0 0|20:30 hard 1 4',
  '06:00 pull 0 2|07:15 desk 3 8|09:30 sled 1 7|17:30 stick 2 0|19:00 engine 1 3',
  '06:00 hard 1 6|07:15 squat 0 5|10:00 hips 3 11|18:00 first 0 2|19:15 clean 2 1|20:45 desk 3 9',
  '06:00 squat 3 4|07:15 engine 1 2|09:30 first 0 5|17:30 pull 0 0|19:00 hips 3 6',
  '07:00 first 0 0|08:15 sled 1 5|09:15 stick 2 2|10:45 engine 1 1|17:00 desk 3 10',
  '08:00 hips 3 4|09:00 hard 1 3|10:30 clean 2 4',
]
export const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const sessions: Session[] = week.flatMap((d, day) => d.split('|').map((s) => {
  const [time, k, c, left] = s.split(' '), [name, type, level, mins, cap] = kinds[k]
  return { id: `${dayNames[day].slice(0, 3).toLowerCase()}-${time.replace(':', '')}`, day, time, mins, name, type, level, coach: coaches[Number(c)], cap, left: Number(left) }
}))
export const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}` }
/** The next date this class runs. A class that has already started today moves to next week. */
export function nextDate(s: Session, now = new Date()) {
  const d = new Date(now), [h, m] = s.time.split(':').map(Number)
  d.setDate(d.getDate() + ((s.day - ((d.getDay() + 6) % 7) + 7) % 7)); d.setHours(h, m, 0, 0)
  if (d <= now) d.setDate(d.getDate() + 7)
  return d
}
export const shortDate = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

export const goals: { id: string; label: string; type: Type | ''; note: string }[] = [
  { id: 'strong', label: 'Get stronger', type: 'strength', note: 'Start on the red plate.' },
  { id: 'fit', label: 'Stop panting on stairs', type: 'engine', note: 'Start on the blue plate.' },
  { id: 'learn', label: 'Learn the Olympic lifts', type: 'lifting', note: 'Start on the yellow plate.' },
  { id: 'move', label: 'Fix my desk back', type: 'mobility', note: 'Start on the green plate.' },
  { id: 'unsure', label: 'No idea yet', type: '', note: 'Any class marked good for a first timer works.' },
]

export type Zone = { id: string; name: string; type?: Type; x: number; y: number; w: number; h: number; kit: string[]; note: string }
export const zones: Zone[] = [
  { id: 'platforms', name: 'Platforms', type: 'lifting', x: 0, y: 0, w: 44, h: 26, kit: ['4 wooden platforms', '4 competition bars, 20 and 15 kg', '320 kg of bumper plates'], note: 'The only place to drop a bar. Please do, it is what they are for.' },
  { id: 'racks', name: 'Racks', type: 'strength', x: 44, y: 0, w: 56, h: 26, kit: ['6 squat racks', '4 flat benches', '2 deadlift bays'], note: 'Three people to a rack at busy times. Ask to work in, nobody minds.' },
  { id: 'turf', name: 'Turf', type: 'engine', x: 0, y: 26, w: 100, h: 14, kit: ['18 metres of turf', '3 sleds', '5 rowers', '2 ropes'], note: 'Keep the lane clear. A sled does not brake.' },
  { id: 'dumbbells', name: 'Dumbbells', x: 62, y: 40, w: 38, h: 20, kit: ['Pairs from 2 to 40 kg', '4 adjustable benches', '1 cable machine'], note: 'Quietest corner before 5 pm.' },
  { id: 'mats', name: 'Mats', type: 'mobility', x: 32, y: 40, w: 30, h: 20, kit: ['16 mats', 'Bands, blocks and rollers', 'A wall to lean on'], note: 'Shoes off here.' },
  { id: 'counter', name: 'Chai and lockers', x: 0, y: 40, w: 32, h: 20, kit: ['Filter water', 'Chai and boiled eggs', '40 lockers', '4 showers'], note: 'Bring your own lock.' },
]
/** Share of the room in use by hour, 6 am to 9 pm. Sample numbers. */
export const busy = { weekday: [82, 90, 64, 38, 30, 18, 12, 10, 12, 20, 34, 70, 96, 100, 78, 42], weekend: [0, 40, 76, 92, 84, 50, 0, 0, 0, 0, 36, 52, 44, 28, 0, 0] }
export const hours = [['Monday to Friday', '6 am to 10 pm'], ['Saturday', '7 am to 12 noon, 4 pm to 8 pm'], ['Sunday', '8 am to 12 noon']]
export const openNow = (d: Date) => { const h = d.getHours(), k = d.getDay(); return k === 0 ? h >= 8 && h < 12 : k === 6 ? (h >= 7 && h < 12) || (h >= 16 && h < 20) : h >= 6 && h < 22 }
