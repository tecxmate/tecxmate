"use client"

import { Flow } from "@/components/hero-bg/flow"
import type { ReactNode } from "react"
import { Box, Check, Cylinder, ISO_R, Part, Screen, Shield, Solid, iso, pts } from "@/components/hero-bg/kit"

/**
 * Home hero background for RoboTecx: a typed request becomes a motion that is tried in simulation and checked for
 * safety before the robot makes it. Left to right: the request (the site takes typed words; Niko, 2026-12-28); the
 * simulated motion on a screen; the safety shield with its tick; the robot arm carrying the cube along the same dashed path.
 *
 * The robot is solid and its geometry is a real one (Niko, 2026-12-28). It works in one upright plane, as such arms do
 * when they move something straight out and back: the joints then only shift on the picture and the two tubes only turn
 * and stretch, so the whole motion is CSS keyframes worked out once, and the pause rules apply. With reduced motion it
 * rests with the cube already moved.
 */

/** A typed request with its send button. 230×92 around (0, 0). */
function Request() {
  return (
    <>
      <Box x={-115} y={-46} w={230} h={92} r={14} />
      <path d="M-90,-16 H44" pathLength={1} className="hbg-ct-text hbg-draw" style={{ animationDelay: "0.4s", animationDuration: "0.7s" }} />
      <path d="M-90,12 H-10" pathLength={1} className="hbg-ct-text hbg-draw" style={{ animationDelay: "1s", animationDuration: "0.4s" }} />
      <circle cx={82} cy={14} r={19} className="hbg-led-still" />
      <path d="M82,23 V6 M74.5,13 L82,5.5 L89.5,13" className="hbg-kit-send" />
    </>
  )
}

// ---- the arm: a real six-joint geometry ----
// Link lengths and offsets of a common 5 kg six-axis arm, in metres (shoulder 0.163 up, upper arm 0.425, forearm
// 0.392, wrist 0.127 / 0.100 / 0.100), drawn at K units a metre. The joint order is the real one: 1 turns the base
// (upright axis), 2, 3 and 4 are parallel (across the platform), 5 is square to them, 6 turns the gripper. The path and
// the joint places were checked against the simulator's model of the same arm (Niko, 2026-12-28: technically correct).
const K = 588
const SHOULDER = 0.163 * K
const L1 = 0.425 * K
const L2 = 0.392 * K
const B_UPPER = 0.138 * K // the upper arm runs beside the base
const B_FORE = 0.007 * K // the forearm comes back over it
const B_TOOL = 0.134 * K // the gripper and the cube
const WRIST = 0.1 * K // joint 4 to the tool's axis, and joint 5 to the flange
const GRIP = 0.145 * K // flange to the middle of the cube
const CUBE = 46
const FROM = -430 // the cube's two places, from the arm's base
const TO = -245
const LIFT = 120

const smooth = (t: number) => t * t * t * (t * (6 * t - 15) + 10) // starts and stops without a jerk

/** The way of the cube: straight up, across, straight down, with rounded corners. k from 0 to 1. */
const WAY: [number, number][] = (() => {
  const r = 48
  const z0 = CUBE / 2
  const z1 = z0 + LIFT
  const out: [number, number][] = []
  const line = (x0: number, y0: number, x1: number, y1: number, n: number) => { for (let i = 0; i < n; i++) out.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]) }
  const turn = (cx: number, cz: number, from: number, to: number) => { for (let i = 0; i < 12; i++) { const a = from + ((to - from) * i) / 12; out.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]) } }
  line(FROM, z0, FROM, z1 - r, 12)
  turn(FROM + r, z1 - r, Math.PI, Math.PI / 2)
  line(FROM + r, z1, TO - r, z1, 14)
  turn(TO - r, z1 - r, Math.PI / 2, 0)
  line(TO, z1 - r, TO, z0, 12)
  out.push([TO, z0])
  return out
})()
function way(k: number): [number, number] {
  const len = [0]
  for (let i = 1; i < WAY.length; i++) len.push(len[i - 1] + Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]))
  const want = k * len[len.length - 1]
  let i = 1
  while (i < WAY.length - 1 && len[i] < want) i++
  const f = (want - len[i - 1]) / (len[i] - len[i - 1])
  return [WAY[i - 1][0] + (WAY[i][0] - WAY[i - 1][0]) * f, WAY[i - 1][1] + (WAY[i][1] - WAY[i - 1][1]) * f]
}

/** Half a loop: come down open, grip, carry, let go, go up. The other half takes the cube back, so nothing jumps. */
function at(t: number) {
  const back = t >= 0.5
  const u = (t % 0.5) * 2
  const [from, to] = back ? [TO, FROM] : [FROM, TO]
  const low = CUBE / 2
  const high = low + 70
  if (u < 0.14) return { a: from, z: high + (low - high) * smooth(u / 0.14), cube: [from, low], open: 1 }
  if (u < 0.2) return { a: from, z: low, cube: [from, low], open: 1 - (u - 0.14) / 0.06 }
  if (u < 0.72) {
    const k = smooth((u - 0.2) / 0.52)
    const p = way(back ? 1 - k : k)
    return { a: p[0], z: p[1], cube: p, open: 0 }
  }
  if (u < 0.78) return { a: to, z: low, cube: [to, low], open: (u - 0.72) / 0.06 }
  return { a: to, z: low + (high - low) * smooth((u - 0.78) / 0.22), cube: [to, low], open: 1 }
}

/** Where joints 3 (elbow) and 4 (first wrist) are for a gripper place, elbow up, tool straight down: [a, z]. */
export function joints(a: number, z: number) {
  const w: [number, number] = [a + WRIST, z + GRIP + WRIST]
  const y = w[1] - SHOULDER
  const d = Math.hypot(w[0], y)
  const s = Math.atan2(y, w[0]) - Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))
  return { elbow: [Math.cos(s) * L1, SHOULDER + Math.sin(s) * L1] as [number, number], wrist: w }
}

const px = (n: number) => String(Math.round(n * 10) / 10)
const spot2 = (a: number, b: number, z: number) => { const [x, y] = iso(a, b, z); return `translate(${px(x)}px,${px(y)}px)` }
/** Stretches a 100-long tube between two points in space. A tube's outline keeps its width at any angle. */
const tube = (p: [number, number], q: [number, number], b: number) => {
  const [x0, y0] = iso(p[0], b, p[1])
  const [x1, y1] = iso(q[0], b, q[1])
  return `translate(${px(x0)}px,${px(y0)}px) rotate(${((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI).toFixed(2)}deg) scaleX(${(Math.hypot(x1 - x0, y1 - y0) / 100).toFixed(4)})`
}
const OPEN = 12
type Pose = ReturnType<typeof at>
const MOVES: Record<string, (p: Pose) => string> = {
  upper: (p) => tube([0, SHOULDER], joints(p.a, p.z).elbow, B_UPPER),
  fore: (p) => { const j = joints(p.a, p.z); return tube(j.elbow, j.wrist, B_FORE) },
  elbow: (p) => { const j = joints(p.a, p.z); return spot2(j.elbow[0], 0, j.elbow[1]) },
  tool: (p) => spot2(p.a, B_TOOL, p.z),
  near: (p) => spot2(-p.open * OPEN, 0, 0),
  far: (p) => spot2(p.open * OPEN, 0, 0),
  cube: (p) => spot2(p.cube[0], B_TOOL, p.cube[1]),
}
const REST = at(0.5 - 1e-6) // the cube has arrived and the gripper is clear of it
const N = 150
const LOOP = 11
const START = 2.6
const CSS = Object.entries(MOVES).map(([name, f]) => {
  const v = Array.from({ length: N + 1 }, (_, i) => f(at(i === N ? 0 : i / N)))
  const keep = v.map((x, i) => (i === 0 || i === N || x !== v[i - 1] || x !== v[i + 1] ? `${((i / N) * 100).toFixed(2)}%{transform:${x}}` : "")).join("")
  return `@keyframes hbg-rb-${name}{${keep}}`
}).join("\n") + `\n@media (prefers-reduced-motion:no-preference){${Object.keys(MOVES).map((n) => `.hbg-rb-${n}{animation:hbg-rb-${n} ${LOOP}s linear ${START}s infinite backwards}`).join("")}}`

function Moving({ part, children }: { part: keyof typeof MOVES; children: ReactNode }) {
  return <g className={`hbg-rb-${part}`} style={{ transform: MOVES[part](REST) }}>{children}</g>
}
/** An arm tube of radius r (units), 100 long, stretched by `tube`. */
function Tube({ r }: { r: number }) {
  const w = r * 2 * ISO_R
  return (
    <>
      <line x1={0} x2={100} y1={0} y2={0} className="hbg-kit-tube" strokeWidth={w + 2} />
      <line x1={0} x2={100} y1={0} y2={0} className="hbg-kit-tube-in" strokeWidth={w - 4} />
    </>
  )
}

const WAY_D = "M" + WAY.map(([a, z]) => iso(a, B_TOOL, z).map(px).join(",")).join(" L")

/** The robot on its platform, drawn around the foot of its base. */
function Robot() {
  const pad = CUBE / 2 + 10
  const place = (a: number) => pts([a - pad, B_TOOL - pad, 0], [a + pad, B_TOOL - pad, 0], [a + pad, B_TOOL + pad, 0], [a - pad, B_TOOL + pad, 0])
  const half = CUBE / 2
  const [wx, wy] = iso(WRIST, 0, WRIST + GRIP) // joint 4 seen from the cube
  return (
    <>
      <Solid a={-520} b={-110} z={-26} da={600} db={290} h={26} />
      {[-420, -320, -220, -120, -20].map((a) => <polyline key={a} points={pts([a, -110, 0], [a, 180, 0])} className="hbg-kit-floor" />)}
      {[-38, 35, 108].map((b) => <polyline key={b} points={pts([-520, b, 0], [80, b, 0])} className="hbg-kit-floor" />)}
      <polygon points={place(FROM)} className="hbg-ct-plus hbg-kit-path" />
      <polygon points={place(TO)} className="hbg-ct-plus hbg-kit-path" />

      {/* the foot and joint 1, which turns on it */}
      <Cylinder axis="z" r={50} from={0} to={10} />
      <Cylinder axis="z" r={42} from={10} to={62} />
      <Cylinder axis="z" r={36} from={62} to={SHOULDER + 34} />
      {/* forearm with joint 3's housing, behind the upper arm */}
      <Moving part="fore"><Tube r={22} /></Moving>
      <Moving part="elbow"><Cylinder axis="b" r={32} from={B_FORE - 32} to={B_FORE + 40} /></Moving>
      {/* upper arm between joints 2 and 3 */}
      <Moving part="upper"><Tube r={27} /></Moving>
      <g transform={`translate(${iso(0, 0, SHOULDER).map(px).join(" ")})`}><Cylinder axis="b" r={36} from={B_UPPER - 40} to={B_UPPER + 36} accent /></g>
      <Moving part="elbow"><Cylinder axis="b" r={32} from={B_UPPER - 36} to={B_UPPER + 32} accent /></Moving>

      <path d={WAY_D} className="hbg-ct-plus hbg-kit-path" />
      {/* the far finger, the cube, then the near finger and the hand */}
      <Moving part="tool"><Moving part="far"><Solid a={half + 1} b={-11} z={-14} da={8} db={22} h={half + 30} /></Moving></Moving>
      <Moving part="cube"><Solid a={-half} b={-half} z={-half} da={CUBE} db={CUBE} h={CUBE} accent /></Moving>
      <Moving part="tool">
        <Moving part="near"><Solid a={-half - 9} b={-11} z={-14} da={8} db={22} h={half + 30} /></Moving>
        <Solid a={-half - 24} b={-15} z={half + 16} da={CUBE + 48} db={30} h={20} />
        <Cylinder axis="z" r={20} from={half + 36} to={GRIP} />
        {/* joint 4 across, joint 5 square to it, joint 6 upright over the gripper */}
        <g transform={`translate(${px(wx)} ${px(wy)})`}><Cylinder axis="b" r={27} from={B_FORE - B_TOOL - 27} to={B_FORE - B_TOOL + 42} /></g>
        <g transform={`translate(${iso(0, 0, GRIP + WRIST).map(px).join(" ")})`}><Cylinder axis="a" r={27} from={-4} to={WRIST + 27} /></g>
        <g transform={`translate(${px(wx)} ${px(wy)})`}><Cylinder axis="b" r={27} from={10} to={30} accent /></g>
        <Cylinder axis="z" r={27} from={GRIP} to={GRIP + WRIST + 29} />
      </Moving>
    </>
  )
}

/** The simulated motion: the same path and cube, small, on a screen. */
function Simulation() {
  return (
    <g transform="translate(-2 16)">
      <polygon points={pts([-46, -20, 0], [46, -20, 0], [46, 20, 0], [-46, 20, 0])} className="hbg-kit-floor" />
      <Solid a={-38} b={-8} z={0} da={16} db={16} h={16} />
      <g className="hbg-kit-thin"><Solid a={24} b={-8} z={0} da={16} db={16} h={16} accent /></g>
      <path d="M-26,-4 V-24 Q-26,-34 -18,-39 L15,-58 Q26,-63 26,-52 V-46" className="hbg-ct-plus hbg-kit-thin2" />
    </g>
  )
}

function Wide() {
  const req = { x: 185, y: 320 }
  const sim = { x: 475, y: 320 }
  const sh = { x: 690, y: 320 }
  const base = { x: 1250, y: 438 }
  const foot = { x: 782, y: 625 }
  return (
    <svg className="hbg-svg hidden xl:block" viewBox="0 0 1600 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d={`M${req.x + 115},${req.y} H${sim.x - 120} M${sim.x + 120},${sim.y} H${sh.x} V${foot.y} H${foot.x}`} className="hbg-line" />
      <Flow box={[1600, 880]} d={`M${req.x + 115},${req.y} L${sim.x - 120},${sim.y}`} delay={1.5} duration={1.2} />
      <Flow box={[1600, 880]} d={`M${sim.x + 120},${sim.y} L${sh.x - 48},${sh.y}`} delay={2} duration={1.2} />
      <Flow box={[1600, 880]} d={`M${sh.x},${sh.y + 66} L${sh.x},${foot.y} L${foot.x},${foot.y}`} delay={2.4} duration={1.8} />
      <Part at={0.15} x={req.x} y={req.y}><Request /></Part>
      <Part at={0.6} x={sim.x} y={sim.y} scale={1.6}><Screen accent><Simulation /></Screen></Part>
      <Part at={1} x={sh.x} y={sh.y} scale={1.5}><Shield /></Part>
      <Check at={2} x={sh.x} y={sh.y} scale={1.6} />
      <Part at={0.8} x={base.x} y={base.y} scale={0.86}><Robot /></Part>
      <style>{CSS}</style>
    </svg>
  )
}

function Tall() {
  const req = { x: 260, y: 92 }
  const sim = { x: 260, y: 262 }
  const sh = { x: 500, y: 262 }
  const base = { x: 570, y: 560 }
  return (
    <svg className="hbg-svg xl:hidden" viewBox="0 0 840 790" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <path d={`M${req.x},${req.y + 46} V${sim.y - 67} M${sim.x + 98},${sim.y} H770 V${base.y + 40} H${base.x + 134}`} className="hbg-line" />
      <Flow box={[840, 790]} d={`M${req.x},${req.y + 46} L${req.x},${sim.y - 67}`} delay={1.5} duration={0.8} />
      <Flow box={[840, 790]} d={`M${sim.x + 98},${sim.y} L${sh.x - 40},${sh.y}`} delay={2} duration={1.2} />
      <Flow box={[840, 790]} d={`M${sh.x + 40},${sh.y} L770,${sh.y} L770,${base.y + 40} L${base.x + 134},${base.y + 40}`} delay={2.4} duration={2.2} />
      <Part at={0.15} x={req.x} y={req.y}><Request /></Part>
      <Part at={0.6} x={sim.x} y={sim.y} scale={1.3}><Screen accent><Simulation /></Screen></Part>
      <Part at={1} x={sh.x} y={sh.y} scale={1.3}><Shield /></Part>
      <Check at={2} x={sh.x} y={sh.y} scale={1.4} />
      <Part at={0.8} x={base.x} y={base.y} scale={0.6}><Robot /></Part>
      <style>{CSS}</style>
    </svg>
  )
}

export default function RoboTecxBg() {
  return (
    <>
      <Tall />
      <Wide />
    </>
  )
}
