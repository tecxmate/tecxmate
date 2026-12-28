import {
  AdditiveBlending, BackSide, BoxGeometry, CanvasTexture, CircleGeometry, Color, CurvePath, ExtrudeGeometry, Group, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoToneMapping, PMREMGenerator, PerspectiveCamera, PlaneGeometry, QuadraticBezierCurve3, Scene, Shape, ShapeGeometry,
  SRGBColorSpace, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer, type BufferGeometry, type Material, type Texture,
} from "three"

/**
 * The laptop of the VoiceTecx opening, drawn live (Niko, 2026-12-27: a row of rendered pictures shivered while scrolling
 * on a phone). `draw` says where the corners of its screen are, and the live app (skytecx-demo.ts) is laid there, so
 * every position of the lid and the camera exists. Lengths are about 2.5 cm; x is right, y is up, z is towards you.
 * No maker's logo: Sky's face is on the lid.
 */
const W = 14, D = 9.8, LID = 9.45
const SCREEN_W = 13.55, SCREEN_H = SCREEN_W * 10 / 16
const HINGE = new Vector3(0, 0.46, -(D / 2 - 0.1))
/** The lid's angle, in degrees back from lying open flat: nearly shut, then open. */
const SHUT = 166, OPEN = 82
const CORNERS = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
const HALF_W = 18 / 51 // half the picture's width at distance 1 (a 51 mm lens)

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const rad = (d: number) => (d * Math.PI) / 180

function rounded(w: number, h: number, r: number) {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** A plate with round corners and soft edges, lying in the xy plane, its back at z = 0. */
function plate(w: number, h: number, thick: number, r: number, bevel: number, curve = 10, soft = 4) {
  const g = new ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)), {
    depth: thick - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: soft, curveSegments: curve,
  })
  g.translate(0, 0, bevel)
  return g
}

function drawn(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas")
  cv.width = w; cv.height = h
  paint(cv.getContext("2d")!)
  const t = new CanvasTexture(cv)
  t.colorSpace = SRGBColorSpace
  return t
}

/** A white studio for the metal to reflect: bright walls, a lamp above, darker strips that give the edges a line. */
function studio(renderer: WebGLRenderer) {
  const s = new Scene()
  const room = new Mesh(new BoxGeometry(60, 40, 60), new MeshBasicMaterial({ color: new Color(0.8, 0.8, 0.83), side: BackSide }))
  s.add(room)
  const card = (w: number, h: number, x: number, y: number, z: number, v: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(v, v, v * 1.02) }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  card(34, 16, 0, 19, -8, 2.6)
  card(16, 26, -27, 8, 10, 1.5)
  card(16, 26, 27, 8, 10, 1.5)
  card(60, 10, 0, 3, -29, 1.35)
  card(60, 5, 0, 12, -28, 0.42)
  card(60, 9, 0, 1, 29, 1.15)
  card(60, 8, 0, -15, 18, 0.35)
  const p = new PMREMGenerator(renderer)
  const env = p.fromScene(s, 0.035).texture
  p.dispose()
  s.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as Material).dispose() } })
  return env
}

/** The site's dark background (--background in app/globals.css). */
const NIGHT = "#141414"

export type Laptop = {
  resize(width: number, height: number, ratio: number): void
  /** p: 0 nearly shut, 0.52 open, 1 the screen fills the window. `room`: the share of the height that is taken by the words
   *  above the laptop, and `foot` below it. Returns the screen's corners in the window: left top, right top, right bottom, left bottom. */
  draw(p: number, room: number, foot?: number, /** false: only the corners, when nothing of the laptop is in sight. */ shown?: boolean): [number, number][]
  /** How far the screen has woken: 0 to 1. */
  awake(p: number): number
  /** The page's dark theme: a dark ground under the same silver laptop. */
  night(on: boolean): void
  dispose(): void
}

export function makeLaptop(canvas: HTMLCanvasElement, small: boolean): Laptop {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "default" })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NoToneMapping
  renderer.setClearColor(0xffffff, 1)
  const scene = new Scene()
  const env = studio(renderer)
  const sharp = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const camera = new PerspectiveCamera(22.5, 16 / 9, 1, 300)
  const trash: (BufferGeometry | Material | Texture)[] = [env]
  const keep = <T extends BufferGeometry | Material | Texture>(x: T) => { trash.push(x); return x }

  const metal = keep(new MeshStandardMaterial({ envMap: env, color: 0xe3e4e9, metalness: 0.95, roughness: 0.3, envMapIntensity: 0.8 }))
  const pad = keep(new MeshStandardMaterial({ envMap: env, color: 0xd9dae0, metalness: 0.95, roughness: 0.2, envMapIntensity: 0.72 }))
  const dark = keep(new MeshStandardMaterial({ envMap: env, color: 0x55565c, metalness: 0.7, roughness: 0.5, envMapIntensity: 0.6 }))
  const glass = keep(new MeshStandardMaterial({ envMap: env, color: 0x050506, metalness: 0, roughness: 0.4, envMapIntensity: 0.14 }))
  const key = keep(new MeshStandardMaterial({ envMap: env, color: 0x0c0c0e, metalness: 0, roughness: 0.55, envMapIntensity: 0.26 }))
  const well = keep(new MeshStandardMaterial({ envMap: env, color: 0x030304, metalness: 0, roughness: 0.9, envMapIntensity: 0.12 }))
  const ink = keep(new MeshBasicMaterial({ color: 0x3f3e47 }))

  // the lower half: drawn lying down (its own x and y), then laid flat
  const base = new Group()
  base.rotation.x = -Math.PI / 2
  scene.add(base)
  const add = (g: BufferGeometry, m: Material, to: Group, x: number, y: number, z: number) => {
    const o = new Mesh(keep(g), m)
    o.position.set(x, y, z)
    to.add(o)
    return o
  }
  add(plate(W, D, 0.4, 0.55, 0.05, 16), metal, base, 0, 0, 0.06)
  add(plate(11.9, 4.55, 0.012, 0.14, 0.004, 6, 1), well, base, 0, 1.65, 0.452)
  add(plate(5.5, 3.35, 0.006, 0.22, 0.002, 8, 1), dark, base, 0, -2.75, 0.457)
  add(plate(5.46, 3.31, 0.008, 0.21, 0.003, 8, 1), pad, base, 0, -2.75, 0.459)
  add(plate(1.9, 0.1, 0.1, 0.04, 0.01, 4, 1), dark, base, 0, -D / 2, 0.4)
  const keys: [number, number, number, number][] = []
  for (const [y, h, n] of [[3.62, 0.44, 14], [2.98, 0.7, 14], [2.2, 0.7, 14], [1.42, 0.7, 13], [0.64, 0.7, 12]]) {
    const w = 11.7 / n
    for (let i = 0; i < n; i++) keys.push([-5.85 + w * (i + 0.5), y, w - 0.1, h - 0.09])
  }
  let at = -5.85
  for (const w of [0.83, 0.83, 0.83, 1.05, 4.35, 1.05, 0.83, 0.64, 0.64, 0.64]) { keys.push([at + w / 2, -0.14, w - 0.1, 0.61]); at += w }
  let caps: InstancedMesh | null = null
  if (small) {
    // On a phone the gaps between the keys are about a pixel wide and flicker while the laptop moves: there the
    // keyboard is a picture, which the graphics chip can soften.
    const board = keep(drawn(1024, 392, (c) => {
      const u = 1024 / 11.9
      c.fillStyle = "#0a0a0b"; c.fillRect(0, 0, 1024, 392)
      for (const [x, y, w, h] of keys) {
        c.fillStyle = "#2c2c2f"
        c.beginPath(); c.roundRect((x - w / 2 + 5.95) * u, (2.275 - (y - 1.65) - h / 2) * u, w * u, h * u, 0.07 * u); c.fill()
      }
    }))
    board.anisotropy = sharp
    add(new PlaneGeometry(11.8, 4.45), keep(new MeshBasicMaterial({ map: board })), base, 0, 1.65, 0.468)
  } else {
    // one cap, stretched for each key, so the whole keyboard is a single draw
    caps = new InstancedMesh(keep(plate(0.75, 0.62, 0.05, 0.07, 0.012, 3, 2)), key, keys.length)
    const m4 = new Matrix4()
    keys.forEach(([x, y, w, h], i) => caps!.setMatrixAt(i, m4.makeScale(w / 0.75, h / 0.62, 1).setPosition(x, y, 0.462)))
    base.add(caps)
  }

  // the lid turns on the hinge; its own y runs from the hinge to the top, its front faces +z
  const lid = new Group()
  lid.position.copy(HINGE)
  scene.add(lid)
  add(plate(W, LID, 0.2, 0.55, 0.05, 16), metal, lid, 0, LID / 2, -0.24)
  add(plate(W - 0.08, LID - 0.08, 0.03, 0.52, 0.008, 16, 2), glass, lid, 0, LID / 2, -0.052)
  add(plate(11.5, 0.34, 0.3, 0.16, 0.04, 6, 2), dark, lid, 0, -0.05, -0.27)
  const eye = keep(new CircleGeometry(0.52, 40))
  for (const x of [-1.39, 1.39]) { const o = new Mesh(eye, ink); o.position.set(x, LID / 2 - 0.17, -0.243); o.rotation.y = Math.PI; lid.add(o) }
  // the mouth is the same drawing as in Sky's pill, so that one can stand in for the other
  const u = 2.78 / 553.4, on = (x: number, y: number) => new Vector3((x - 512) * u, (y - 492.4) * u, 0)
  const mouth = new CurvePath<Vector3>()
  const line = [on(393, 527), on(400, 575), on(440, 600), on(475, 621), on(512, 621), on(549, 621), on(584, 600), on(624, 575), on(631, 527)]
  for (let i = 0; i < 8; i += 2) mouth.add(new QuadraticBezierCurve3(line[i], line[i + 1], line[i + 2]))
  const smile = new Group()
  smile.add(new Mesh(keep(new TubeGeometry(mouth, 64, 17 * u, 8)), ink))
  for (const end of [line[0], line[8]]) { const o = new Mesh(keep(new SphereGeometry(17 * u, 16, 12)), ink); o.position.copy(end); smile.add(o) }
  smile.position.set(0, LID / 2 - 0.17, -0.243)
  smile.scale.z = 0.05
  lid.add(smile)

  const face = keep(new ShapeGeometry(rounded(SCREEN_W, SCREEN_H, 0.34), 14))
  // the screen itself is dark glass: the live app lies over it
  const light = keep(new MeshBasicMaterial({ color: 0x0d0c12 }))
  const screenY = LID - 0.24 - SCREEN_H / 2
  const screen = new Mesh(face, light)
  screen.position.set(0, screenY, -0.012)
  lid.add(screen)

  // the screen's colours on the metal in front of it
  const glow = drawn(256, 256, (c) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, 256, 256)
    const g = c.createLinearGradient(0, 0, 256, 0)
    g.addColorStop(0, "#5a3560"); g.addColorStop(0.5, "#4a3f68"); g.addColorStop(1, "#66442f")
    c.fillStyle = g; c.fillRect(0, 0, 256, 256)
    const f = c.createLinearGradient(0, 0, 0, 256)
    f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(0.85, "rgba(0,0,0,1)")
    c.fillStyle = f; c.fillRect(0, 0, 256, 256)
  })
  keep(glow)
  const shine = keep(new MeshBasicMaterial({ map: glow, blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }))
  const shineGeo = keep(new ShapeGeometry(rounded(W - 0.16, D - 0.16, 0.5), 12))
  const sp = shineGeo.attributes.position, su = shineGeo.attributes.uv
  for (let i = 0; i < sp.count; i++) su.setXY(i, sp.getX(i) / W + 0.5, sp.getY(i) / D + 0.5)
  const spill = new Mesh(shineGeo, shine)
  spill.position.set(0, 0, 0.475)
  base.add(spill)

  // the shadow on the ground, which has the page's colour: a tight one under the edges and a wide soft one
  const ground = (colour: string, ink: string, deep: number) => keep(drawn(1024, 1024, (c) => {
    c.fillStyle = colour; c.fillRect(0, 0, 1024, 1024)
    const u = 1024 / 44 // the plane is 44 wide
    const block = (w: number, h: number, dy: number, blur: number, a: number) => {
      // the shadow of a shape that is itself off the canvas: Safari has no blur filter for canvas
      c.save(); c.shadowColor = `rgba(${ink},${Math.min(1, a * deep)})`; c.shadowBlur = blur * u * 2; c.shadowOffsetX = 3000; c.fillStyle = "#000"
      c.beginPath(); c.roundRect(512 - 3000 - (w * u) / 2, 512 - (h * u) / 2 + dy * u, w * u, h * u, 0.6 * u); c.fill(); c.restore()
    }
    block(W + 0.6, D + 0.6, 0.4, 2, 0.17)
    block(W + 0.1, D + 0.1, 0.12, 0.7, 0.3)
    block(W - 0.1, D - 0.1, 0.05, 0.16, 0.5)
  }))
  const day = ground("#fff", "28,28,40", 1)
  let dusk: Texture | null = null
  const floorSkin = keep(new MeshBasicMaterial({ map: day }))
  const floor = add(new PlaneGeometry(44, 44), floorSkin, base, 0, 0, 0)
  floor.renderOrder = -1

  // where the camera stands: above the shut lid, in front of the open one, then straight before the screen
  const from = [new Vector3(0, 24, 47), new Vector3(0, 7.6, 0)]
  const middle = [new Vector3(0, 11.5, 41), new Vector3(0, 4.6, 0)]
  const up = new Vector3(0, Math.sin(rad(OPEN)), -Math.cos(rad(OPEN)))
  const out = new Vector3(0, Math.cos(rad(OPEN)), Math.sin(rad(OPEN)))
  const centre = HINGE.clone().addScaledVector(up, screenY)
  const near = [centre.clone(), centre.clone()]
  const eyeAt = new Vector3(), lookAt = new Vector3()
  const pin = new Vector3(), side = new Vector3()
  /** Where the hinge is in the window with the camera as it stands: its height (0 top, 1 bottom) and its half width. */
  const hinge = () => {
    pin.copy(HINGE).project(camera)
    side.copy(HINGE).setX(W / 2).project(camera)
    return { y: (1 - pin.y) / 2, w: side.x }
  }
  const stand = (p: number, half: number, aspect: number, far: number) => {
    const a = ease(p / 0.5), b = p < 0.52 ? ease((p - 0.42) / 0.56) : mix(OPENED, 1, ease((p - 0.52) / 0.48))
    near[0].copy(near[1]).addScaledVector(out, far)
    eyeAt.lerpVectors(from[0], middle[0], a).lerp(near[0], b)
    lookAt.lerpVectors(from[1], middle[1], a).lerp(near[1], b)
    camera.position.copy(eyeAt)
    camera.lookAt(lookAt)
    camera.fov = (Math.atan(half / aspect) * 360) / Math.PI
    camera.aspect = aspect
    camera.zoom = 1
    camera.clearViewOffset() // also brings the projection up to date
    camera.updateMatrixWorld()
    return b
  }
  let width = 1, height = 1

  const OPENED = ease((0.52 - 0.42) / 0.56)
  const awake = (p: number) => ease((p - 0.08) / 0.2)

  return {
    awake,
    night(on) {
      renderer.setClearColor(on ? NIGHT : "#ffffff", 1)
      floorSkin.map = on ? (dusk ??= ground(NIGHT, "0,0,0", 2)) : day
    },
    resize(w, h, ratio) {
      width = w; height = h
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
    },
    draw(p, room, foot = 0, shown = true) {
      const aspect = width / height, tall = aspect < 1.1
      lid.rotation.x = -Math.PI / 2 + rad(mix(SHUT, OPEN, ease(p / 0.52)))
      const wake = awake(p)
      shine.opacity = 0.42 * wake

      // half the picture's width at distance 1. A tall window is measured by its width, a wide one by its height.
      const half = Math.max(tall ? HALF_W / 1.7 : 0, (HALF_W * 9 / 16) * aspect * 0.8 / (1 - room))
      // In the last view the film fills the window from edge to edge, with no border and no laptop (Niko, 2026-12-27).
      // What does not fit is left out at the bottom first: the app's pill is at the top of the film.
      const far = Math.min(SCREEN_W / 2 / half, (SCREEN_H / 2 / half) * aspect) / 1.035
      const seen = Math.min(1, (far * half * 2) / aspect / SCREEN_H)
      near[1].copy(centre).addScaledVector(up, SCREEN_H * (0.5 - Math.min((1 - seen) / 2, 0.04) - seen / 2))

      // The hinge is the anchor (Niko, 2026-12-27: it "changes the anchor point"). While the lid opens it stays on one
      // point of the window at one size, so only the lid moves; then it goes straight to its place in the last view.
      stand(1, half, aspect, far)
      const end = hinge()
      const b = stand(p, half, aspect, far)
      const here = hinge()
      const open = { y: room + (1 - room - foot) * 0.65, w: Math.min(0.74, ((1 - room - foot) * height * 0.95) / width) }
      // nothing but the lid moves until it is open; then the laptop comes nearer until its screen is the window
      const k = clamp((b - OPENED) / (1 - OPENED))
      const zoom = (open.w * Math.pow(end.w / open.w, k)) / here.w
      // how far along the hinge's own growth is, so its height and its size move as one
      const way = (here.w * zoom - open.w) / (end.w - open.w)
      const y = mix(open.y, end.y, way)
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      camera.setViewOffset(width, height, 0, (hinge().y - y) * height, width, height)
      if (shown) renderer.render(scene, camera)
      else scene.updateMatrixWorld()
      return CORNERS.map(([x, y]) => {
        pin.set((x * SCREEN_W) / 2, (y * SCREEN_H) / 2, 0)
        screen.localToWorld(pin).project(camera)
        return [((pin.x + 1) / 2) * width, ((1 - pin.y) / 2) * height]
      })
    },
    dispose() {
      for (const x of trash) x.dispose()
      caps?.dispose()
      renderer.dispose()
    },
  }
}
