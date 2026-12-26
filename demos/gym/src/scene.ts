import {
  CanvasTexture, CircleGeometry, CubeTexture, CylinderGeometry, DirectionalLight, Group, HemisphereLight, LatheGeometry, MathUtils, Mesh, MeshPhongMaterial,
  MixOperation, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SRGBColorSpace, TorusGeometry, Vector2, WebGLRenderer, BoxGeometry,
} from 'three'
import { plates } from './data'
import type { Plate, PlateId } from './data'

type Opts = { reduced: boolean; on: PlateId[]; collars: boolean; onLost: () => void }
const breathe = () => new Promise<void>((r) => setTimeout(r, 0))
const SHAFT = 0.655, SLEEVE = 0.4, GAP = 0.003, AWAY = 0.62 // metres from the middle of the bar

/** Studio reflections: a few soft strips of light on six small faces, painted instead of downloaded. */
function studio() {
  const faces = [0, 1, 2, 3, 4, 5].map((n) => {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const g = c.getContext('2d')!
    if (n === 2) g.fillStyle = '#ffffff'
    else if (n === 3) g.fillStyle = '#7d8489'
    else { const bg = g.createLinearGradient(0, 0, 0, 64); bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.42, '#c9ced2'); bg.addColorStop(0.5, '#5d6468'); bg.addColorStop(0.62, '#33383c'); bg.addColorStop(1, '#7d8489'); g.fillStyle = bg }
    g.fillRect(0, 0, 64, 64)
    if (n !== 2 && n !== 3) { g.fillStyle = '#ffffff'; g.fillRect(8 + n * 5, 4, 16, 22) }
    return c
  })
  const t = new CubeTexture(faces); t.colorSpace = SRGBColorSpace; t.needsUpdate = true
  return t
}
/** Raised lettering for a plate face, set around the hub. */
function face(p: Plate) {
  const c = document.createElement('canvas'); c.width = c.height = 512
  const g = c.getContext('2d')!; g.translate(256, 256); g.fillStyle = p.ink; g.textAlign = 'center'; g.textBaseline = 'middle'
  const small = p.r < 0.2
  const arc = (text: string, at: number, r: number, size: number, gap: number) => {
    g.font = `800 ${size}px "Saira Variable", sans-serif`
    const w = [...text].map((ch) => g.measureText(ch).width + gap), all = w.reduce((a, b) => a + b, 0)
    let a = at - all / 2 / r
    ;[...text].forEach((ch, i) => { a += w[i] / 2 / r; g.save(); g.rotate(a); g.translate(0, -r); g.fillText(ch, 0, 0); g.restore(); a += w[i] / 2 / r })
  }
  arc(String(p.kg), 0, small ? 166 : 176, small ? 92 : 84, 2); arc(String(p.kg), Math.PI, small ? 166 : 176, small ? 92 : 84, 2)
  if (!small) { arc('DHAKKA', Math.PI / 2, 178, 46, 4); arc('DHAKKA', -Math.PI / 2, 178, 46, 4) }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4
  return t
}

export async function createBar(canvas: HTMLCanvasElement, o: Opts) {
  await document.fonts.load('800 80px "Saira Variable"')
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  let ratio = Math.min(devicePixelRatio, 1.75)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  await breathe()
  const scene = new Scene(), camera = new PerspectiveCamera(17, 1, 0.1, 30)
  const env = studio()
  const steel = new MeshPhongMaterial({ color: '#d9dde0', envMap: env, reflectivity: 0.72, combine: MixOperation, shininess: 90, specular: '#ffffff' })
  const dark = new MeshPhongMaterial({ color: '#2a2e32', envMap: env, reflectivity: 0.1, combine: MixOperation, shininess: 30 })
  const grip = new MeshPhongMaterial({ color: '#80878c', envMap: env, reflectivity: 0.16, combine: MixOperation, shininess: 40 })

  const room = new Group(); room.rotation.y = 0.62; scene.add(room)
  const lift = new Group(); room.add(lift) // gives a little under a landing plate
  const spin = new Group(); lift.add(spin) // everything that turns
  const cyl = (r: number, len: number, x: number, m: MeshPhongMaterial, parent: Group = spin, seg = 32) => {
    const mesh = new Mesh(new CylinderGeometry(r, r, len, seg).rotateZ(Math.PI / 2), m); mesh.position.x = x; mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh
  }
  cyl(0.0145, SHAFT * 2, 0, steel); cyl(0.0152, 0.4, -0.4, grip); cyl(0.0152, 0.4, 0.4, grip); cyl(0.0152, 0.16, 0, grip)
  for (const s of [-1, 1]) {
    cyl(0.0252, SLEEVE, s * (SHAFT + SLEEVE / 2), steel); cyl(0.037, 0.028, s * (SHAFT - 0.012), steel); cyl(0.019, 0.003, s * (SHAFT + SLEEVE + 0.001), dark)
    // the stand
    const post = new Mesh(new BoxGeometry(0.05, 0.31, 0.05), dark); post.position.set(s * 0.52, -0.18, 0)
    const foot = new Mesh(new BoxGeometry(0.06, 0.03, 0.34), dark); foot.position.set(s * 0.52, -0.325, 0)
    const hook = new Mesh(new TorusGeometry(0.026, 0.011, 8, 16, Math.PI).rotateX(Math.PI).rotateY(Math.PI / 2), dark); hook.position.set(s * 0.52, 0.004, 0)
    for (const m of [post, foot, hook]) { m.castShadow = m.receiveShadow = true; room.add(m) }
  }
  await breathe()

  type Body = { p: Plate; sides: Group[]; x: number; v: number; on: boolean; mats: MeshPhongMaterial[]; landed: boolean }
  const bodies: Body[] = []
  const build = (p: Plate) => {
    const h = p.t / 2, r = p.r, small = r < 0.2, k = small ? 0.62 : 1
    const profile = [[0.026, -h], [0.052 * k, -h], [0.058 * k, -h * 0.62], [r * 0.86, -h * 0.62], [r * 0.9, -h], [r - 0.004, -h], [r, -h + 0.004], [r, h - 0.004], [r - 0.004, h], [r * 0.9, h], [r * 0.86, h * 0.62], [0.058 * k, h * 0.62], [0.052 * k, h], [0.026, h]].map(([a, b]) => new Vector2(a, b))
    const rubber = new MeshPhongMaterial({ color: p.hex, envMap: env, reflectivity: 0.05, combine: MixOperation, shininess: 26, specular: '#5a5a5a', transparent: true })
    const letters = new MeshPhongMaterial({ map: face(p), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    const tyre = new LatheGeometry(profile, 64).rotateZ(-Math.PI / 2), hub = new CylinderGeometry(0.047 * k, 0.047 * k, p.t + 0.002, 32, 1, false).rotateZ(Math.PI / 2)
    const disc = new CircleGeometry(r * 0.99, 48).rotateY(Math.PI / 2).translate(h * 0.62 + 0.0008, 0, 0)
    const hubMat = steel.clone(); hubMat.transparent = true
    const sides = [-1, 1].map((s) => {
      const g = new Group(), a = new Mesh(tyre, rubber), b = new Mesh(hub, hubMat), c = new Mesh(disc, letters)
      a.castShadow = a.receiveShadow = true
      if (s < 0) g.rotation.y = Math.PI
      g.add(a, b, c); g.rotation.x = p.kg // each plate goes on at its own angle
      spin.add(g); return g
    })
    const body: Body = { p, sides, x: 0, v: 0, on: false, mats: [rubber, letters, hubMat], landed: true }
    bodies.push(body); bodies.sort((a, b) => plates.indexOf(a.p) - plates.indexOf(b.p))
    return body
  }
  // Plates already on the bar come first. The rest are made one by one once the page is calm, or when asked for.
  for (const p of plates) if (o.on.includes(p.id)) { build(p); await breathe() }
  const lever0 = dark.clone(); lever0.color.set('#C8202B')
  const clips = [-1, 1].map((s) => { const g = new Group(); cyl(0.037, 0.03, 0, dark, g); const lever = new Mesh(new BoxGeometry(0.014, 0.05, 0.016), lever0); lever.position.y = 0.048; g.add(lever); g.userData.s = s; spin.add(g); return g })
  const clip = { x: 0, v: 0, on: false }

  const floor = new Mesh(new PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.26 }))
  floor.position.y = -0.34; floor.receiveShadow = true; scene.add(floor)
  scene.add(new HemisphereLight('#ffffff', '#aeb6bb', 2.1))
  const key = new DirectionalLight('#ffffff', 2.4); key.position.set(-1.6, 3.4, 2.6); key.castShadow = true
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 1.2, bottom: -1.2, near: 0.5, far: 8 }); key.shadow.normalBias = 0.004; key.shadow.radius = 5
  const rimLight = new DirectionalLight('#dfe8f2', 1.1); rimLight.position.set(3, 1, 1.5); scene.add(key, rimLight)

  let raf = 0, last = 0, dead = false, first = true, held = false, omega = 0, mass = 20, heavy = 0
  const bounce = { y: 0, v: 0 }
  const seat = () => { let at = SHAFT + 0.004; const m = new Map<PlateId, number>(); for (const b of bodies) if (b.on) { m.set(b.p.id, at + b.p.t / 2); at += b.p.t + GAP } return { m, end: at } }
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(paint) }

  function set(on: PlateId[], collars: boolean, jump = false) {
    for (const p of plates) if (on.includes(p.id) && !bodies.some((b) => b.p === p)) build(p)
    for (const b of bodies) {
      const now = on.includes(b.p.id)
      if (now && !b.on && !jump) { b.landed = false; if (b.x < 0.02) { b.x = SHAFT + AWAY; b.v = 0 } }
      b.on = now
    }
    mass = 20 + 2 * bodies.reduce((s, b) => s + (b.on ? b.p.kg : 0), 0)
    if (collars && !clip.on && clip.x < 0.02) clip.x = SHAFT + AWAY
    clip.on = collars
    if (jump || o.reduced) { const s = seat(); for (const b of bodies) { b.x = b.on ? s.m.get(b.p.id)! : 0; b.v = 0; b.landed = true } clip.x = collars ? s.end + 0.016 : 0; clip.v = 0 }
    wake()
  }

  function paint(now: number) {
    raf = 0
    if (dead) return
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now
    let busy = held
    const s = seat(), out = SHAFT + AWAY
    const glide = (b: { x: number; v: number }, goal: number) => {
      for (let n = 0; n < 2; n++) { b.v += ((goal - b.x) * 120 - b.v * 19) * (dt / 2); b.x += b.v * (dt / 2) }
      if (Math.abs(goal - b.x) < 0.0004 && Math.abs(b.v) < 0.004) { b.x = goal; b.v = 0; return false }
      return true
    }
    for (const b of bodies) {
      if (b.x > 0) {
        const goal = b.on ? s.m.get(b.p.id)! : out
        if (glide(b, goal)) busy = true
        if (b.on && !b.landed && b.x - goal < 0.03) { b.landed = true; bounce.v -= b.p.kg * 0.006 }
        if (!b.on && b.x > out - 0.03) b.x = 0
      }
      const show = b.x > 0
      b.sides[0].visible = b.sides[1].visible = show
      if (show) { b.sides[0].position.x = -b.x; b.sides[1].position.x = b.x; const a = MathUtils.clamp((out - b.x) / 0.22, 0, 1); for (const m of b.mats) m.opacity = a; b.sides.forEach((g) => { (g.children[0] as Mesh).castShadow = a > 0.6 }) }
    }
    if (clip.x > 0) { if (glide(clip, clip.on ? s.end + 0.016 : out)) busy = true; if (!clip.on && clip.x > out - 0.03) clip.x = 0 }
    clips.forEach((g) => { g.visible = clip.x > 0; g.position.x = g.userData.s * clip.x })
    bounce.v += (-bounce.y * 900 - bounce.v * 26) * dt; bounce.y += bounce.v * dt
    if (Math.abs(bounce.y) + Math.abs(bounce.v) > 0.0006) busy = true
    lift.position.y = MathUtils.clamp(bounce.y, -0.012, 0.012)
    if (!held && omega) {
      // More mass keeps turning for longer, and is slower to get going.
      omega *= Math.exp(-dt * 1.15 * Math.sqrt(40 / mass)); omega -= Math.sign(omega) * Math.min(Math.abs(omega), 0.12 * dt)
      spin.rotation.x += omega * dt
      if (Math.abs(omega) < 0.02) omega = 0; else busy = true
    }
    const t0 = performance.now()
    renderer.render(scene, camera)
    const ms = performance.now() - t0
    if (!first && ratio > 1) { heavy = ms > 28 ? heavy + 1 : 0; if (heavy > 6) { ratio = 1; key.castShadow = false; resize() } }
    first = false
    if (busy) raf = requestAnimationFrame(paint); else last = 0
  }

  let size = { w: 1, h: 1 }
  function resize() {
    const b = canvas.parentElement!.getBoundingClientRect()
    if (!b.width || !b.height) return
    size = { w: b.width, h: b.height }
    renderer.setPixelRatio(ratio); renderer.setSize(b.width, b.height, false)
    const a = (camera.aspect = b.width / b.height), t = Math.tan(MathUtils.degToRad(camera.fov / 2))
    // Wide screens see the whole bar. Tall ones move in on the near end.
    const wide = MathUtils.clamp((a - 1.2) / 1.2, 0, 1), across = MathUtils.lerp(1.2, 2.2, wide), up = 0.8
    const d = Math.max(across / 2 / t / a, up / 2 / t), cx = MathUtils.lerp(-0.34, -0.06, wide)
    room.rotation.y = MathUtils.lerp(0.95, 0.72, wide)
    camera.position.set(cx, 0.2 * d * 0.7, d); camera.lookAt(cx, -0.075, 0)
    camera.updateProjectionMatrix(); wake()
  }
  set(o.on, o.collars, true)
  await renderer.compileAsync(scene, camera)
  await breathe()
  // First pictures in two small steps, so no single one holds up the page.
  resize(); cancelAnimationFrame(raf); raf = 0
  for (const b of bodies) for (const g of b.sides) g.visible = false
  renderer.render(scene, camera); await breathe()
  for (const b of bodies) { renderer.initTexture(b.mats[1].map!); await breathe() }
  const rest = setInterval(() => {
    const p = plates.find((x) => !bodies.some((b) => b.p === x))
    if (!p) { clearInterval(rest); return }
    const b = build(p); for (const g of b.sides) g.visible = false
    renderer.initTexture(b.mats[1].map!)
  }, 700)
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement!)

  // Turning by hand. Up and down on a mouse, sideways on a touch screen, so the page still scrolls.
  let drag: { id: number; x: number; y: number; t: number; v: number } | null = null
  const down = (e: PointerEvent) => { if (drag || e.button) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0 }; omega = 0; held = true; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; wake() }
  const move = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const metre = (2 * camera.position.length() * Math.tan(MathUtils.degToRad(camera.fov / 2))) / size.h
    const turn = ((e.clientY - drag.y) + (e.clientX - drag.x) * 0.9) * metre / 0.225, dt = Math.max(1, e.timeStamp - drag.t) / 1000
    spin.rotation.x += turn
    drag.v = drag.v * 0.6 + (turn / dt) * 0.4; drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp
    wake()
  }
  const up = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const still = e.timeStamp - drag.t > 90
    held = false; canvas.style.cursor = ''
    omega = still || o.reduced ? 0 : MathUtils.clamp(drag.v, -26, 26) * Math.min(1, 70 / mass)
    drag = null; wake()
  }
  const lost = (e: Event) => { e.preventDefault(); o.onLost() }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('webglcontextlost', lost)

  return {
    set, push() { if (o.reduced) { spin.rotation.x += 0.6; wake(); return } omega += 520 / mass; wake() },
    dispose() {
      dead = true; clearInterval(rest); cancelAnimationFrame(raf); ro.disconnect()
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); canvas.removeEventListener('webglcontextlost', lost)
      scene.traverse((x) => { const m = x as Mesh; if (m.isMesh) { m.geometry.dispose(); const mt = m.material as MeshPhongMaterial; mt.map?.dispose(); mt.dispose() } })
      env.dispose(); renderer.dispose()
    },
  }
}
export type BarScene = Awaited<ReturnType<typeof createBar>>
