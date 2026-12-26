import {
  BoxGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight, IcosahedronGeometry, InstancedMesh, MathUtils, Matrix4,
  Mesh, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, Plane, Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from 'three'
import type { BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { CORE, D, W, letters, plans } from './plan'
import type { Item, Letter, Win } from './plan'
import { flats, floors } from './data'

const STOREY = 3.1, GROUND = 3.6, OUT = 20, SLAB = 0.28
const baseY = (floor: number) => GROUND + (floor - 1) * STOREY
type Opts = { reduced: boolean; night: boolean; onFloor: (n: number | null) => void; onFlat: (id: string) => void; labels: () => HTMLElement[]; onLost: () => void }

/** Box from plan coordinates: x0..x1 east, y0..y1 south, z0..z1 up. */
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  new BoxGeometry(x1 - x0, z1 - z0, y1 - y0).translate((x0 + x1) / 2 - W / 2, (z0 + z1) / 2, (y0 + y1) / 2 - D / 2)

/** A straight wall with openings. Windows keep a sill and a lintel, doors only a lintel. */
function wall(out: BufferGeometry[], dir: 'h' | 'v', at: number, from: number, to: number, thick: number, gaps: { a: number; b: number; sill: number }[], tall = 2.75) {
  const put = (a: number, b: number, z0: number, z1: number) => {
    if (b - a < 0.01) return
    out.push(dir === 'h' ? box(a, b, at - thick / 2, at + thick / 2, z0, z1) : box(at - thick / 2, at + thick / 2, a, b, z0, z1))
  }
  let c = from
  for (const g of [...gaps].sort((p, q) => p.a - q.a)) {
    put(c, g.a, 0, tall)
    put(g.a, g.b, 2.15, tall)
    if (g.sill) put(g.a, g.b, 0, g.sill)
    c = g.b
  }
  put(c, to, 0, tall)
}

/** Lets the page answer taps and paint between two pieces of setup work. */
const breathe = () => new Promise<void>((r) => setTimeout(r, 0))

async function floorParts() {
  const plaster: BufferGeometry[] = [], teal: BufferGeometry[] = [], slab: BufferGeometry[] = []
  const items: Record<Item['tone'], BufferGeometry[]> = { cloth: [], wood: [], white: [], teal: [] }
  const glass = {} as Record<Letter, BufferGeometry>, plate = {} as Record<Letter, BufferGeometry>
  for (const l of letters) {
    await breathe()
    const p = plans[l], east = l === 'A' || l === 'D', south = l === 'C' || l === 'D'
    const edgeX = east ? W : 0, edgeY = south ? D : 0
    slab.push(box(p.x - 0.12, p.x + p.w + 0.12, p.y - (south ? 0 : 0.12), p.y + p.h + (south ? 0.12 : 0), -SLAB, 0))
    plate[l] = box(p.x, p.x + p.w, p.y, p.y + p.h, 0, 0.03)
    const on = (side: Win['side']) => p.wins.filter((w) => w.side === side && !w.door).map((w) => ({ a: w.from, b: w.to, sill: w.room.includes('ath') ? 1.4 : 0.9 }))
    wall(plaster, 'h', edgeY + (south ? -0.12 : 0.12), p.x, p.x + p.w, 0.24, on(south ? 'S' : 'N'))
    const bal = p.rooms.find((r) => r.kind === 'balcony')!
    wall(plaster, 'v', edgeX + (east ? -0.12 : 0.12), south ? bal.y + bal.h : 0, south ? D : bal.y, 0.24, on(east ? 'E' : 'W'))
    for (const s of p.walls) wall(plaster, s.dir, s.at, s.from, s.to, 0.12, s.gaps.map(([a, b]) => ({ a, b, sill: 0 })))
    if (!south) wall(plaster, 'h', 9, p.x, p.x + p.w, 0.2, [])
    // balcony rail
    const rx = edgeX + (east ? -0.06 : 0.06)
    teal.push(box(rx - 0.04, rx + 0.04, bal.y, bal.y + bal.h, 0.98, 1.06))
    for (let y = bal.y + 0.1; y < bal.y + bal.h; y += 0.26) teal.push(box(rx - 0.02, rx + 0.02, y, y + 0.05, 0, 1))
    const panes: BufferGeometry[] = []
    for (const w of p.wins) {
      const z0 = w.door ? 0.05 : w.room.includes('ath') ? 1.4 : 0.9, half = (w.to - w.from) / 2
      if (w.side === 'N' || w.side === 'S') {
        const o = w.side === 'S' ? -1 : 1
        panes.push(box(w.from, w.to, w.at + o * 0.13 - 0.02, w.at + o * 0.13 + 0.02, z0, 2.15))
        const y = w.at - o * 0.05
        teal.push(box(w.from - half, w.from - 0.03, y - 0.04, y + 0.04, z0, 2.2), box(w.to + 0.03, w.to + half, y - 0.04, y + 0.04, z0, 2.2))
      } else {
        const o = w.side === 'E' ? -1 : 1, x = w.door ? w.at : w.at + o * 0.13
        panes.push(box(x - 0.02, x + 0.02, w.from, w.to, z0, 2.15))
        if (!w.door && !w.room.includes('ath')) {
          const sx = w.at - o * 0.05
          teal.push(box(sx - 0.04, sx + 0.04, w.from - half, w.from - 0.03, z0, 2.2), box(sx - 0.04, sx + 0.04, w.to + 0.03, w.to + half, z0, 2.2))
        }
      }
    }
    glass[l] = mergeGeometries(panes)
    for (const it of p.items) items[it.tone].push(box(it.x, it.x + it.w, it.y, it.y + it.h, 0.03, it.tall))
  }
  // lift lobby and stairs
  const c = CORE
  slab.push(box(c.x + 0.12, c.x + c.w - 0.12, c.y, c.y + c.h, -SLAB, 0))
  wall(plaster, 'h', c.y + 0.1, c.x, c.x + c.w, 0.2, [{ a: 10.8, b: 12.2, sill: 0.9 }])
  wall(plaster, 'h', c.y + c.h - 0.1, c.x, c.x + c.w, 0.2, [{ a: 10.8, b: 12.2, sill: 0.9 }])
  for (let k = 0; k < 9; k++) items.white.push(box(9.7, 11.4, 2 + k * 0.42, 2.38 + k * 0.42, 0, 0.17 * (k + 1)))
  plaster.push(box(9.7, 11.3, 12.6, 14.4, 0, 2.75), box(11.7, 13.3, 12.6, 14.4, 0, 2.75))
  teal.push(box(10, 11, 12.53, 12.6, 0, 2.1), box(12, 13, 12.53, 12.6, 0, 2.1))
  return { plaster: mergeGeometries(plaster), teal: mergeGeometries([...teal, ...items.teal]), slab: mergeGeometries(slab), glass, plate, cloth: mergeGeometries(items.cloth), wood: mergeGeometries(items.wood), white: mergeGeometries(items.white) }
}

class Spring {
  v = 0
  constructor(public x: number, public goal = x, private k = 90, private c = 17) {}
  step(dt: number, snap: boolean) {
    if (snap) { this.x = this.goal; this.v = 0; return false }
    for (let n = 0; n < 2; n++) { this.v += ((this.goal - this.x) * this.k - this.v * this.c) * (dt / 2); this.x += this.v * (dt / 2) }
    if (Math.abs(this.goal - this.x) < 0.002 && Math.abs(this.v) < 0.01) { this.x = this.goal; this.v = 0; return false }
    return true
  }
}

export async function createScene(canvas: HTMLCanvasElement, o: Opts) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  let ratio = Math.min(devicePixelRatio, 1.75)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new Scene()
  await breathe()
  const camera = new PerspectiveCamera(26, 1, 1, 400)

  // Every colour has a day and a night value.
  const tones: { m: { color: Color }; day: Color; night: Color }[] = []
  const mat = (day: string, night: string) => {
    const m = new MeshLambertMaterial({ color: day })
    tones.push({ m, day: new Color(day), night: new Color(night) })
    return m
  }
  const mats = {
    plaster: mat('#f6f8f9', '#8e9cc4'), slab: mat('#dfe7ec', '#6f7da8'), teal: mat('#0b7a80', '#0d5a68'), dark: mat('#8fb2c6', '#1a2548'),
    ground: mat('#a9cbb4', '#1d3350'), path: mat('#e6ebee', '#3a4772'), leaf: mat('#4c9a72', '#1f4a52'), trunk: mat('#8a6d58', '#3a3450'),
    cloth: mat('#7fa6d6', '#6b86c4'), wood: mat('#c99a63', '#a98458'), white: mat('#ffffff', '#c4cde8'),
    free: mat('#ffe2a3', '#ffcf7d'), held: mat('#e9c0a0', '#a07a72'), sold: mat('#b9c4cf', '#4c5880'), chosen: mat('#ffc13d', '#ffc13d'),
  }
  const lit = mat('#8fb2c6', '#ffc766')
  lit.emissive = new Color('#ffb84a')

  const hemi = new HemisphereLight('#ffffff', '#b8c9c2', 1.9)
  const key = new DirectionalLight('#fff4e0', 2.3)
  key.position.set(-30, 52, 38)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -34, right: 34, top: 40, bottom: -26, near: 1, far: 130 })
  key.shadow.normalBias = 0.12
  key.shadow.bias = -0.0008
  scene.add(hemi, key)

  const put = (g: BufferGeometry, m: MeshLambertMaterial, parent: Group | Scene, cast = true) => {
    const mesh = new Mesh(g, m)
    mesh.castShadow = cast; mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  const parts = await floorParts()
  await breathe()
  const groups = new Map<number, Group>()
  const plates = new Map<string, Mesh>()
  for (const n of floors) {
    const g = new Group()
    g.position.y = baseY(n)
    g.userData.floor = n
    put(parts.plaster, mats.plaster, g); put(parts.slab, mats.slab, g); put(parts.teal, mats.teal, g, false)
    const inside = new Group()
    inside.name = 'inside'; inside.visible = false
    put(parts.cloth, mats.cloth, inside); put(parts.wood, mats.wood, inside); put(parts.white, mats.white, inside)
    g.add(inside)
    for (const l of letters) {
      const f = flats.find((x) => x.floor === n && x.letter === l)!
      put(parts.glass[l], f.status === 'free' ? lit : mats.dark, g, false)
      plates.set(f.id, put(parts.plate[l], mats[f.status], g, false))
    }
    groups.set(n, g)
    scene.add(g)
  }
  await breathe()
  // roof
  const top = baseY(10)
  const roof = new Group(); roof.position.y = top
  put(mergeGeometries([box(-0.15, 9.6, -0.15, D + 0.15, -SLAB, 0), box(9.6, 13.4, 1.4, 16.6, -SLAB, 0), box(13.4, W + 0.15, -0.15, D + 0.15, -SLAB, 0)]), mats.slab, roof)
  put(mergeGeometries([
    box(0, 9.5, 0, 0.2, 0, 1), box(0, 9.5, D - 0.2, D, 0, 1), box(13.5, W, 0, 0.2, 0, 1), box(13.5, W, D - 0.2, D, 0, 1), box(0, 0.2, 0, D, 0, 1), box(W - 0.2, W, 0, D, 0, 1),
    box(9.5, 13.5, 1.5, 1.7, 0, 1), box(9.5, 13.5, 16.3, 16.5, 0, 1), box(9.7, 13.3, 4, 12, 0, 2.6),
  ]), mats.plaster, roof)
  put(mergeGeometries([box(2, 5, 3, 5.4, 0.5, 2.1), box(16, 23, 11.5, 13, 0.4, 0.5), box(16, 23, 14, 15.5, 0.4, 0.5)]), mats.teal, roof)
  scene.add(roof)
  // ground floor on pillars, with parking below
  const under: BufferGeometry[] = [box(9.6, 13.4, 1.6, 16.4, 0, GROUND - SLAB)]
  for (const x of [0.5, 4.8, 9, 14, 19.5, 25]) for (const y of [0.5, 6, 12, 17.5]) under.push(box(x - 0.25, x + 0.25, y - 0.25, y + 0.25, 0, GROUND - SLAB))
  put(mergeGeometries(under), mats.plaster, scene)
  const cars: BufferGeometry[] = []
  for (const x of [2.7, 6.8, 16.6, 22.2]) cars.push(box(x - 0.9, x + 0.9, 11.8, 16, 0.3, 0.95), box(x - 0.75, x + 0.75, 12.8, 15, 0.95, 1.5))
  put(mergeGeometries(cars), mats.cloth, scene)
  put(new CircleGeometry(44, 48).rotateX(-Math.PI / 2).translate(0, -0.06, 0), mats.ground, scene, false)
  put(mergeGeometries([box(-2, 27.5, -2, 20, -0.05, 0), box(9, 14, 20, 51, -0.05, 0)]), mats.path, scene, false)
  const spots = [[-22, -8, 1], [-19, 3, 1.2], [-24, 13, 0.9], [-17, -17, 1.3], [-4, -22, 1.1], [9, -20, 1.4], [20, -15, 1], [23, -2, 1.25], [20, 10, 0.95], [28, 7, 1.1], [-30, 1, 1.2], [15, -28, 1.2], [-13, -27, 1], [31, -9, 1.1]]
  const crowns = new InstancedMesh(new IcosahedronGeometry(2.6, 2), mats.leaf, spots.length), stems = new InstancedMesh(new CylinderGeometry(0.22, 0.3, 3, 7), mats.trunk, spots.length)
  spots.forEach(([x, z, s], n) => {
    crowns.setMatrixAt(n, new Matrix4().makeScale(s, s * 1.15, s).setPosition(x, 4.6 * s, z))
    stems.setMatrixAt(n, new Matrix4().makeScale(s, s, s).setPosition(x, 1.5 * s, z))
  })
  crowns.castShadow = stems.castShadow = true
  scene.add(crowns, stems)

  await breathe()
  // State
  const slide = new Map(floors.map((n) => [n, new Spring(0)]))
  let open: number | null = null, hover: number | null = null, chosen: string | null = null
  const cam = { az: new Spring(-0.5, -0.5, 45, 13), el: new Spring(0.2, 0.2, 45, 13), dist: new Spring(90, 90, 45, 13), y: new Spring(15, 15, 45, 13), z: new Spring(0, 0, 45, 13) }
  const dusk = new Spring(o.night ? 1 : 0, o.night ? 1 : 0, 30, 11)
  let size = { w: 1, h: 1 }, raf = 0, last = 0, dead = false, held = false, first = true

  const fit = (w: number, h: number) => {
    const t = Math.tan(MathUtils.degToRad(camera.fov / 2))
    return Math.max(h / 2 / t, w / 2 / t / (size.w / size.h))
  }
  const near = (a: number, to: number) => to + Math.round((a - to) / (Math.PI * 2)) * Math.PI * 2
  function aim() {
    const f = open ?? [...slide].find(([, s]) => s.x > 1.6)?.[0] ?? null
    const t = f === null ? 0 : open !== null && !held ? 1 : MathUtils.clamp((slide.get(f)!.x - 1.6) / (OUT - 1.6), 0, 1)
    const tall = size.w / size.h < 0.9
    cam.y.goal = MathUtils.lerp(tall ? 16 : 16.5, f === null ? 16.5 : baseY(f), t)
    cam.z.goal = MathUtils.lerp(0, OUT - 1, t)
    cam.el.goal = MathUtils.lerp(0.2, 1.02, t)
    cam.dist.goal = MathUtils.lerp(fit(tall ? 36 : 40, 40), fit(tall ? 29 : 32, 25) + 8, t)
    if (t > 0.05 && open !== null) cam.az.goal = MathUtils.lerp(cam.az.goal, near(cam.az.x, tall ? -0.1 : -0.22), held ? t * 0.2 : 1)
  }

  const q = new Vector3()
  function paint(now: number) {
    raf = 0
    if (dead) return
    const dt = Math.min(0.04, last ? (now - last) / 1000 : 0.016)
    last = now
    let busy = held
    let moved = first
    for (const [n, s] of slide) {
      if (!(held && drag?.floor === n)) {
        s.goal = n === open ? OUT : n === hover && open === null ? 1.1 : 0
        const x0 = s.x
        if (s.step(dt, o.reduced)) busy = true
        if (x0 !== s.x) moved = true
      } else moved = true
      const g = groups.get(n)!
      g.position.z = s.x
      g.getObjectByName('inside')!.visible = s.x > 2
    }
    aim()
    for (const s of Object.values(cam)) if (s.step(dt, o.reduced || first)) busy = true
    if (dusk.step(dt, o.reduced)) busy = true
    const n = MathUtils.clamp(dusk.x, 0, 1)
    for (const t of tones) t.m.color.lerpColors(t.day, t.night, n)
    lit.emissiveIntensity = n * 0.9
    hemi.intensity = MathUtils.lerp(1.9, 1.15, n)
    hemi.color.set('#ffffff').lerp(new Color('#8ea4e8'), n)
    key.intensity = MathUtils.lerp(2.3, 0.9, n)
    key.color.set('#fff4e0').lerp(new Color('#a9bcff'), n)

    const { az, el, dist, y, z } = cam
    camera.position.set(Math.sin(az.x) * Math.cos(el.x) * dist.x, y.x + Math.sin(el.x) * dist.x, z.x + Math.cos(az.x) * Math.cos(el.x) * dist.x)
    camera.lookAt(0, y.x, z.x)
    if (moved) renderer.shadowMap.needsUpdate = true
    const t0 = performance.now()
    renderer.render(scene, camera)
    if (first) firstMs = performance.now() - t0
    slow(performance.now() - t0)
    first = false
    place()
    if (busy) raf = requestAnimationFrame(paint)
    else last = 0
  }
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(paint) }

  // Weak graphics: drop sharpness and shadows rather than the 3D.
  let heavy = 0, firstMs = 0
  function slow(ms: number) {
    if (first || ratio === 1) return
    heavy = ms > 28 ? heavy + 1 : 0
    if (heavy > 6) { ratio = 1; key.castShadow = false; resize() }
  }

  function place() {
    const els = o.labels()
    const s = open === null ? 0 : slide.get(open)!.x
    const show = s > OUT * 0.82
    els.forEach((el) => {
      const p = plans[el.dataset.letter as Letter]
      q.set(p.x + p.w / 2 - W / 2, baseY(open ?? 1) + 1, p.y + p.h / 2 - D / 2 + s).project(camera)
      el.style.transform = `translate(-50%, -50%) translate(${(((q.x + 1) / 2) * size.w).toFixed(1)}px, ${(((1 - q.y) / 2) * size.h).toFixed(1)}px)`
      el.toggleAttribute('data-show', show)
    })
  }

  function resize() {
    const b = canvas.parentElement!.getBoundingClientRect()
    if (!b.width || !b.height) return
    size = { w: b.width, h: b.height }
    renderer.setPixelRatio(ratio)
    renderer.setSize(b.width, b.height, false)
    camera.aspect = b.width / b.height
    camera.updateProjectionMatrix()
    first = first || o.reduced
    renderer.shadowMap.needsUpdate = true
    wake()
  }
  aim()
  await renderer.compileAsync(scene, camera)
  await breathe()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas.parentElement!)

  // Picking
  const ray = new Raycaster(), pt = new Vector2(), ground = new Plane(new Vector3(0, 1, 0))
  function hit(e: PointerEvent) {
    const b = canvas.getBoundingClientRect()
    pt.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
    ray.setFromCamera(pt, camera)
    if (open !== null) {
      ground.constant = -baseY(open) - 0.5
      if (ray.ray.intersectPlane(ground, q)) {
        const x = q.x + W / 2, y = q.z - slide.get(open)!.x + D / 2
        const l = letters.find((k) => { const p = plans[k]; return x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h })
        if (l) return { floor: open, flat: `${open}${l}` }
        if (x > -1 && x < W + 1 && y > -1 && y < D + 1) return { floor: open }
      }
    }
    const f = ray.intersectObjects([...groups.values()], true)[0]
    if (!f) return null
    const g = f.object.parent!
    return { floor: (g.userData.floor ?? g.parent!.userData.floor) as number }
  }

  type Drag = { id: number; x: number; y: number; px: number; py: number; t: number; vy: number; vx: number; mode: '' | 'spin' | 'pull'; floor: number | null; flat?: string; from: number }
  let drag: Drag | null = null
  let claimed = false
  const down = (e: PointerEvent) => {
    if (drag || e.button) return
    const h = hit(e)
    cam.az.v = 0
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: e.timeStamp, vy: 0, vx: 0, mode: '', floor: h?.floor ?? null, flat: h?.flat, from: 0 }
    claimed = false
  }
  const move = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) {
      if (e.pointerType === 'mouse') {
        const h = hit(e)
        canvas.style.cursor = h ? 'pointer' : 'grab'
        const n = open === null ? (h?.floor ?? null) : null
        if (n !== hover) { hover = n; wake() }
      }
      return
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.mode) {
      if (Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 6 : 2)) return
      if (Math.abs(dx) > Math.abs(dy)) { if (open === null) drag.mode = 'spin' }
      // Down pulls a floor out. Up only counts on a floor that is already out, so the page can still scroll.
      else if (drag.floor !== null && (open === null ? dy > 0 : drag.floor === open && dy < 0)) drag.mode = 'pull'
      if (!drag.mode) { drag = null; return }
      claimed = held = true
      hover = null
      drag.from = drag.floor ? slide.get(drag.floor)!.x : 0
      drag.x = e.clientX; drag.y = e.clientY
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = 'grabbing'
    }
    const dt = Math.max(1, e.timeStamp - drag.t)
    drag.vx = 0.7 * drag.vx + 0.3 * ((e.clientX - drag.px) / dt)
    drag.vy = 0.7 * drag.vy + 0.3 * ((e.clientY - drag.py) / dt)
    if (drag.mode === 'spin') { cam.az.x -= (e.clientX - drag.px) * 0.006; cam.az.goal = cam.az.x; cam.az.v = 0 }
    else {
      const s = slide.get(drag.floor!)!
      let x = drag.from + ((e.clientY - drag.y) / Math.min(200, size.h * 0.4)) * OUT
      if (x < 0) x *= 0.15
      if (x > OUT) x = OUT + (x - OUT) * 0.15
      s.x = x; s.v = 0
    }
    drag.px = e.clientX; drag.py = e.clientY; drag.t = e.timeStamp
    wake()
  }
  const up = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const d = drag
    drag = null; held = false; claimed = false
    canvas.style.cursor = 'grab'
    if (!d.mode) {
      if (e.type === 'pointercancel') return
      if (d.flat) o.onFlat(d.flat)
      else if (d.floor !== null) o.onFloor(d.floor === open ? null : d.floor)
      else if (open !== null) o.onFloor(null)
      return
    }
    const still = e.timeStamp - d.t > 80
    if (d.mode === 'spin') { if (!still && !o.reduced) cam.az.goal = cam.az.x - d.vx * 1.6 }
    else {
      const s = slide.get(d.floor!)!, v = still ? 0 : d.vy
      s.v = (v * 1000 * OUT) / 200
      const out = v > 0.35 ? true : v < -0.35 ? false : s.x > OUT * (open === d.floor ? 0.7 : 0.3)
      const next = out ? d.floor : null
      if (next !== open) o.onFloor(next)
    }
    wake()
  }
  const leave = () => { if (hover !== null) { hover = null; wake() } }
  const stopScroll = (e: TouchEvent) => { if (claimed && e.cancelable) e.preventDefault() }
  const lost = (e: Event) => { e.preventDefault(); o.onLost() }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('touchmove', stopScroll, { passive: false })
  canvas.addEventListener('webglcontextlost', lost)

  return {
    setOpen(n: number | null) { open = n; hover = null; if (n === null) cam.az.goal = near(cam.az.x, -0.5); wake() },
    setNight(v: boolean) { dusk.goal = v ? 1 : 0; wake() },
    setChosen(id: string | null) {
      if (chosen) plates.get(chosen)!.material = mats[flats.find((f) => f.id === chosen)!.status]
      chosen = id
      if (id) plates.get(id)!.material = mats.chosen
      wake()
    },
    /** One short hint after loading: a floor slides forward and back. */
    hint(n: number) {
      // Not on devices where even one frame is hard work.
      if (o.reduced || open !== null || firstMs > 60 || ratio === 1 && devicePixelRatio > 1) return
      hover = n; wake()
      setTimeout(() => { if (hover === n) { hover = null; wake() } }, 700)
    },
    wake,
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      for (const [k, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['pointerleave', leave]] as const) canvas.removeEventListener(k, f as EventListener)
      canvas.removeEventListener('touchmove', stopScroll)
      scene.traverse((x) => { if (x instanceof Mesh) x.geometry.dispose() })
      for (const t of tones) (t.m as MeshLambertMaterial).dispose()
      crowns.dispose(); stems.dispose()
      key.shadow.map?.dispose()
      renderer.dispose()
    },
  }
}
export type BuildingScene = Awaited<ReturnType<typeof createScene>>
