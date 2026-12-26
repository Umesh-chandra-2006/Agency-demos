import type { AreaId } from './data'

/** Outline of a limb: two circles of different size joined by their outer tangents. */
function limb(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const b = Math.acos((r1 - r2) / Math.hypot(x2 - x1, y2 - y1))
  const p = (x: number, y: number, r: number, t: number) => `${(x + r * Math.cos(t)).toFixed(1)} ${(y + r * Math.sin(t)).toFixed(1)}`
  return `M${p(x1, y1, r1, a - b)}L${p(x2, y2, r2, a - b)}A${r2} ${r2} 0 ${r2 > r1 ? 1 : 0} 1 ${p(x2, y2, r2, a + b)}L${p(x1, y1, r1, a + b)}A${r1} ${r1} 0 ${r1 > r2 ? 1 : 0} 1 ${p(x1, y1, r1, a - b)}Z`
}
const ball = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}A${rx} ${ry} 0 1 1 ${x + rx} ${y}A${rx} ${ry} 0 1 1 ${x - rx} ${y}Z`
/** The same limb on both sides of the body. */
const pair = (f: (m: (x: number) => number) => string) => f((x) => x) + f((x) => 320 - x)

export type Part = { id: AreaId; d: string; x: number; y: number }

const head = 'M160 12C189 12 202 34 201 62C200 92 183 116 160 116C137 116 120 92 119 62C118 34 131 12 160 12Z'
const arms: Part[] = [
  { id: 'arm', x: 249, y: 262, d: pair((m) => limb(m(80), 208, 18, m(69), 278, 15)) + pair((m) => limb(m(67), 304, 14, m(56), 372, 10)) },
  { id: 'hand', x: 270, y: 410, d: pair((m) => limb(m(53), 395, 11, m(48), 428, 9)) + pair((m) => limb(m(64), 402, 5, m(67), 418, 4.5)) },
]
const legs = (id: AreaId): Part[] => [
  { id: 'thigh', x: 193, y: 470, d: pair((m) => limb(m(130), 436, 28, m(126), 536, 20)) },
  { id: 'knee', x: 195, y: 572, d: pair((m) => ball(m(125), 573, 17.5, 15)) },
  { id: 'calf', x: 197, y: 640, d: pair((m) => limb(m(124), 612, 19, m(123), 692, 11)) },
  { id: id, x: 200, y: 726, d: pair((m) => limb(m(123), 716, 11, m(112), 731, 11)) },
]

export const front: Part[] = [
  { id: 'chest', x: 160, y: 198, d: 'M116 146C132 141 144 141 160 146C176 141 188 141 204 146C213 166 212 210 205 246C176 256 144 256 115 246C108 210 107 166 116 146Z' },
  { id: 'abdomen', x: 160, y: 298, d: 'M117 254C145 263 175 263 203 254C200 284 201 312 206 338C176 347 144 347 114 338C119 312 120 284 117 254Z' },
  { id: 'pelvis', x: 160, y: 374, d: 'M113 346C144 355 176 355 207 346C211 362 213 378 213 394C194 393 175 400 165 418C162 423 158 423 155 418C145 400 126 393 107 394C107 378 109 362 113 346Z' },
  { id: 'shoulder', x: 232, y: 168, d: pair((m) => limb(m(96), 160, 14, m(84), 174, 19)) },
  { id: 'head', x: 176, y: 48, d: head },
  { id: 'throat', x: 160, y: 124, d: 'M144 114C154 122 166 122 176 114L178 133C166 138 154 138 142 133Z' },
  ...arms,
  ...legs('foot'),
]

export const back: Part[] = [
  { id: 'upperback', x: 160, y: 190, d: 'M144 112C154 120 166 120 176 112L179 136C190 140 198 142 205 146C214 172 212 208 204 238C176 246 144 246 116 238C108 208 106 172 115 146C122 142 130 140 141 136Z' },
  { id: 'lowerback', x: 160, y: 290, d: 'M118 247C145 255 175 255 202 247C199 280 201 308 206 332C176 341 144 341 114 332C119 308 121 280 118 247Z' },
  { id: 'hip', x: 188, y: 380, d: 'M113 340C144 349 176 349 207 340C212 358 214 376 214 394C194 393 175 400 165 418C162 423 158 423 155 418C145 400 126 393 106 394C106 376 108 358 113 340Z' },
  { id: 'shoulder', x: 232, y: 168, d: pair((m) => limb(m(96), 160, 14, m(84), 174, 19)) },
  { id: 'head', x: 176, y: 48, d: head },
  ...arms,
  ...legs('foot'),
]
