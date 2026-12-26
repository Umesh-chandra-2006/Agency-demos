/** One source for the 3D building, the floor plans and the front elevation. Metres. x runs east, y runs south. */
export type Letter = 'A' | 'B' | 'C' | 'D'
export type Side = 'N' | 'E' | 'S' | 'W'
export type Box = { x: number; y: number; w: number; h: number }
export type Room = Box & { name: string; /** where the name fits between the furniture */ tx?: number; ty?: number; kind: 'bed' | 'living' | 'kitchen' | 'bath' | 'hall' | 'balcony' }
/** `dir` h runs along x at y, v runs along y at x. Gaps are door openings. */
export type Wall = { dir: 'h' | 'v'; at: number; from: number; to: number; gaps: [number, number][] }
export type Item = Box & { tall: number; tone: 'cloth' | 'wood' | 'white' | 'teal' }
export type Win = { room: string; side: Side; at: number; from: number; to: number; door?: boolean }

export const W = 25.5
export const D = 18
export const CORE = { x: 9.5, y: 1.5, w: 4, h: 15 }

type Template = { w: number; outer: 'left' | 'right'; rooms: Room[]; walls: Wall[]; items: Item[] }
const r = (name: string, kind: Room['kind'], x: number, y: number, w: number, h: number): Room => ({ name, kind, x, y, w, h })
const h = (at: number, from: number, to: number, ...gaps: [number, number][]): Wall => ({ dir: 'h', at, from, to, gaps })
const v = (at: number, from: number, to: number, ...gaps: [number, number][]): Wall => ({ dir: 'v', at, from, to, gaps })
const i = (tone: Item['tone'], x: number, y: number, w: number, hh: number, tall: number): Item => ({ tone, x, y, w, h: hh, tall })

const two: Template = {
  w: 9.5, outer: 'left',
  rooms: [
    r('Main bedroom', 'bed', 0, 0, 3.3, 3.8), r('Second bedroom', 'bed', 3.3, 0, 3, 3.8), r('Kitchen', 'kitchen', 6.3, 0, 3.2, 3.8),
    r('Bath', 'bath', 0, 3.8, 2.4, 1.6), r('Hall', 'hall', 2.4, 3.8, 4.9, 1.6), r('Guest bath', 'bath', 7.3, 3.8, 2.2, 1.6),
    r('Balcony', 'balcony', 0, 5.4, 1.5, 3.6), r('Living and dining', 'living', 1.5, 5.4, 8, 3.6),
  ],
  walls: [
    v(3.3, 0, 3.8), v(6.3, 0, 3.8), h(3.8, 0, 9.5, [0.8, 1.6], [2.45, 3.25], [4.4, 5.3], [6.4, 7.2]), v(2.4, 3.8, 5.4), v(7.3, 3.8, 5.4, [4.2, 5]),
    h(5.4, 0, 9.5, [3.2, 6.8]), v(1.5, 5.4, 9, [5.9, 8.5]), v(9.5, 0, 9, [7, 8]),
  ],
  items: [
    i('cloth', 0.75, 0.4, 1.8, 2, 0.5), i('white', 0.85, 0.45, 1.6, 0.45, 0.62), i('cloth', 4.1, 0.4, 1.4, 2, 0.5), i('white', 4.2, 0.45, 1.2, 0.4, 0.62), i('white', 6.5, 0.2, 2.8, 0.6, 0.9), i('white', 8.8, 0.8, 0.55, 2, 0.9),
    i('teal', 2, 7.95, 2.6, 0.85, 0.45), i('teal', 2, 8.5, 2.6, 0.3, 0.8), i('wood', 2.6, 6.9, 1.3, 0.6, 0.35), i('wood', 6.4, 6.3, 1.7, 1, 0.75), i('white', 0.2, 4, 0.8, 1.1, 0.4), i('white', 8.7, 4, 0.6, 0.9, 0.4),
  ],
}
const three: Template = {
  w: 12, outer: 'right',
  rooms: [
    r('Kitchen', 'kitchen', 0, 0, 2.9, 3.6), r('Third bedroom', 'bed', 2.9, 0, 2.9, 3.6), r('Second bedroom', 'bed', 5.8, 0, 2.9, 3.6), r('Main bedroom', 'bed', 8.7, 0, 3.3, 3.6),
    r('Guest bath', 'bath', 0, 3.6, 2, 1.6), r('Hall', 'hall', 2, 3.6, 7.6, 1.6), r('Bath', 'bath', 9.6, 3.6, 2.4, 1.6),
    r('Living and dining', 'living', 0, 5.2, 10.3, 3.8), r('Balcony', 'balcony', 10.3, 5.2, 1.7, 3.8),
  ],
  walls: [
    v(2.9, 0, 3.6), v(5.8, 0, 3.6), v(8.7, 0, 3.6), h(3.6, 0, 12, [2.05, 2.85], [3.9, 4.8], [6.8, 7.7], [8.75, 9.55], [10.4, 11.2]), v(2, 3.6, 5.2, [4, 4.8]), v(9.6, 3.6, 5.2),
    h(5.2, 0, 12, [3.4, 7.2]), v(10.3, 5.2, 9, [5.8, 8.4]), v(0, 0, 9, [7, 8]),
  ],
  items: [
    i('white', 0.2, 0.2, 2.5, 0.6, 0.9), i('white', 0.2, 0.8, 0.55, 2, 0.9), i('cloth', 3.7, 0.4, 1.3, 2, 0.5), i('white', 3.8, 0.45, 1.1, 0.4, 0.62), i('cloth', 6.5, 0.4, 1.5, 2, 0.5), i('white', 6.6, 0.45, 1.3, 0.4, 0.62),
    i('cloth', 9.5, 0.4, 1.8, 2, 0.5), i('white', 9.6, 0.45, 1.6, 0.45, 0.62), i('teal', 6.6, 7.95, 3, 0.85, 0.45), i('teal', 6.6, 8.5, 3, 0.3, 0.8), i('wood', 7.4, 6.8, 1.4, 0.7, 0.35), i('wood', 1.6, 6.4, 2.1, 1, 0.75),
    i('white', 0.2, 3.8, 0.6, 0.9, 0.4), i('white', 11, 3.8, 0.8, 1.1, 0.4),
  ],
}

export type FlatPlan = Box & { letter: Letter; rooms: Room[]; walls: Wall[]; items: Item[]; wins: Win[]; door: { x: number; from: number; to: number } }

const round = (n: number) => Math.round(n * 100) / 100

function place(letter: Letter): FlatPlan {
  const east = letter === 'A' || letter === 'D'
  const south = letter === 'C' || letter === 'D'
  const t = east ? three : two
  const ox = east ? 13.5 : 0
  const fy = (y: number, hh = 0) => round(south ? D - y - hh : y)
  const box = <T extends Box>(b: T): T => ({ ...b, x: round(b.x + ox), y: fy(b.y, b.h) })
  const spot = (q: Room): Room => {
    const [x, y] = q.kind === 'living' ? (east ? [5.55, 7.2] : [7, 8.2]) : [q.x + q.w / 2 + (east && q.kind === 'kitchen' ? 0.35 : 0), q.kind === 'balcony' ? q.y + q.h / 2 : q.kind === 'kitchen' ? 2 : 3]
    return { ...box(q), tx: round(x + ox), ty: fy(y) }
  }
  const flip = (a: number, b: number): [number, number] => (south ? [round(D - b), round(D - a)] : [a, b])
  const walls = t.walls.map((s): Wall =>
    s.dir === 'h'
      ? { ...s, at: fy(s.at), from: s.from + ox, to: s.to + ox, gaps: s.gaps.map(([a, b]) => [a + ox, b + ox]) }
      : { ...s, at: s.at + ox, from: flip(s.from, s.to)[0], to: flip(s.from, s.to)[1], gaps: s.gaps.map(([a, b]) => flip(a, b)) },
  )
  // Outside windows follow from which rooms touch the outer edges.
  const wins: Win[] = []
  const outX = t.outer === 'left' ? 0 : t.w
  for (const room of t.rooms) {
    if (room.kind === 'hall' || room.kind === 'balcony') continue
    if (room.y === 0) {
      const c = room.x + ox + room.w / 2, half = room.kind === 'kitchen' ? 0.6 : 0.8
      wins.push({ room: room.name, side: south ? 'S' : 'N', at: south ? D : 0, from: round(c - half), to: round(c + half) })
    }
    if (room.x === outX || round(room.x + room.w) === outX) {
      const c = room.y + room.h / 2, half = room.kind === 'bath' ? 0.35 : 0.7
      const [a, b] = flip(c - half, c + half)
      wins.push({ room: room.name, side: east ? 'E' : 'W', at: ox + outX, from: round(a), to: round(b) })
    }
  }
  const bw = t.walls.find((s) => s.dir === 'v' && s.gaps[0]?.[1] - s.gaps[0]?.[0] > 2)!
  const [a, b] = flip(...bw.gaps[0])
  wins.push({ room: 'Living and dining', side: east ? 'E' : 'W', at: ox + bw.at, from: a, to: b, door: true })
  const [da, db] = flip(7, 8)
  return { letter, x: ox, y: south ? 9 : 0, w: t.w, h: 9, rooms: t.rooms.map(spot), walls, items: t.items.map(box), wins, door: { x: east ? 13.5 : 9.5, from: da, to: db } }
}
export const plans: Record<Letter, FlatPlan> = { A: place('A'), B: place('B'), C: place('C'), D: place('D') }
export const letters: Letter[] = ['A', 'B', 'C', 'D']

/** Sun direction on an equinox day in Hyderabad (17 degrees north), as a unit vector the light comes FROM. */
export function sun(hour: number) {
  const a = ((hour - 12) * 15 * Math.PI) / 180
  const lat = (17.4 * Math.PI) / 180
  return { east: -Math.sin(a), south: Math.cos(a) * Math.sin(lat), up: Math.cos(a) * Math.cos(lat) }
}
const normals: Record<Side, [number, number]> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }
/** Patches of direct sun on the floor, one polygon per window. */
export function sunPatches(p: FlatPlan, hour: number) {
  const s = sun(hour)
  if (s.up <= 0.02) return []
  const out: { room: Room; points: [number, number][]; strength: number; deep: boolean }[] = []
  for (const win of p.wins) {
    const [nx, ny] = normals[win.side]
    const facing = s.east * nx + s.south * ny
    if (facing < 0.08) continue
    const room = p.rooms.find((q) => q.name === win.room)!
    const reach = (z: number): [number, number] => [(-s.east / s.up) * z, (-s.south / s.up) * z]
    const lo = reach(win.door ? 0 : 0.9), hi = reach(2.1)
    const at = (c: number, d: [number, number]): [number, number] => (win.side === 'N' || win.side === 'S' ? [c + d[0], win.at + d[1]] : [win.at + d[0], c + d[1]])
    out.push({ room, points: [at(win.from, lo), at(win.to, lo), at(win.to, hi), at(win.from, hi)], strength: Math.min(1, facing * 1.4), deep: (facing / s.up) * 2.1 > 0.9 })
  }
  return out
}
