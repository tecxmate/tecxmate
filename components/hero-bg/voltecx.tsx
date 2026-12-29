"use client"

import type { CSSProperties, ReactNode } from "react"
import { useLanguage } from "@/components/language-provider"
import { Flow } from "@/components/hero-bg/flow"

/**
 * Home hero background for Voltecx (Niko, 2026-11-30): the AI designs a buck converter in front of you. It places the
 * parts in three groups, simulates the circuit (current runs along the top rail, the gate and output-ripple traces
 * start), then optimizes it in one beat: the lossy series resistor R1 and the diode turn red, R1 goes (the wire
 * closes), the diode becomes a MOSFET and a second output capacitor C2 comes in, which shrinks the ripple trace. Two
 * meters follow (efficiency up, ripple down) and "Optimized" with a check closes it. Parts the AI added stay purple.
 * No numbers: this is an illustration, not a benchmark.
 *
 * Four beats, not a dozen (Niko, 2026-11-30: "too many steps", janky). The whole timeline is CSS animation delays,
 * not React timers, so nothing re-renders while it plays, and the hero's pause button, the off-screen pause and the
 * idle pause freeze it in one piece (with timers the story ran on behind a pause and its labels stayed invisible).
 * Only opacity and transform animate. The elements' resting styles are the optimized end state, which is what
 * reduced motion shows.
 */

// when each beat starts, in seconds from the slide's start
const T = { a: 0.2, b: 0.5, c: 0.8, sim: 1.5, flag: 3.0, opt: 3.5, done: 4.8 }

const LABELS = {
  en: { place: "Placing parts", sim: "Simulating", opt: "Optimizing", done: "Optimized", eff: "Efficiency", ripple: "Ripple" },
  zh: { place: "放置元件", sim: "模擬中", opt: "最佳化中", done: "已最佳化", eff: "效率", ripple: "漣波" },
}

// CSS custom properties for the animation delays (globals.css, "Voltecx")
const at = (vars: Record<string, number>): CSSProperties =>
  Object.fromEntries(Object.entries(vars).map(([k, v]) => [`--${k}`, `${v}s`])) as CSSProperties

function square(x0: number, y0: number, w: number, h: number, n: number) {
  let d = `M${x0},${y0}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x},${y0 - h} L${x + w * 0.45},${y0 - h} L${x + w * 0.45},${y0} L${x + w},${y0}`
  }
  return d
}
// output ripple: up while the switch is on (the first 45% of each period), down for the rest
function triangle(x0: number, y0: number, w: number, a: number, n: number) {
  let d = `M${x0},${y0 + a}`
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w
    d += ` L${x + w * 0.45},${y0 - a} L${x + w},${y0 + a}`
  }
  return d
}
const W = 80 // one switching period, in picture units

// a part that fades in at `on`
const In = ({ on, added, children }: { on: number; added?: boolean; children: ReactNode }) => (
  <g className={`et-in${added ? " hbg-et-new" : ""}`} style={at({ d: on })}>
    {children}
  </g>
)
// a part of the first draft that turns red at the flag and goes at the edit. The red is a copy that fades in over it:
// animating the stroke colour from the wires' color-mix() lands on the wrong colour in Chromium (green, not red).
const Cut = ({ on, children }: { on: number; children: ReactNode }) => (
  <g className="et-gone" style={at({ d: on, out: T.opt })}>
    {children}
    <g className="et-in hbg-et-red" style={at({ d: T.flag })}>
      {children}
    </g>
  </g>
)

// What the AI is doing now: a blinking dot and a line of text per beat, the dot turning into a check at the end.
// (x, y) is the dot's centre, (tx, ty) where the text starts.
function Status({ x, y, tx, ty, lang }: { x: number; y: number; tx: number; ty: number; lang: "en" | "zh" }) {
  const L = LABELS[lang]
  const beats: [string, number, number?][] = [
    [L.place, T.a, T.sim],
    [L.sim, T.sim + 0.1, T.flag],
    [L.opt, T.flag + 0.1, T.done],
    [L.done, T.done + 0.1],
  ]
  return (
    <>
      <g className="et-gone" style={at({ d: T.a, out: T.done })}>
        <circle cx={x} cy={y} r={7} className="hbg-led" />
      </g>
      {/* the pop-in animates transform, so the position lives on an outer group */}
      <g transform={`translate(${x} ${y})`}>
        <g className="et-check" style={at({ d: T.done })}>
          <circle r={16} className="hbg-led-still" />
          <path d="M-7,0 L-2,5 L7,-5" className="hbg-et-tick" />
        </g>
      </g>
      {beats.map(([text, on, off]) => (
        <g key={text} className={off === undefined ? "et-say" : "et-say et-said"} style={at(off === undefined ? { d: on } : { d: on, out: off })}>
          <text x={tx} y={ty} className="hbg-et-text">{text}</text>
        </g>
      ))}
    </>
  )
}

// Efficiency and ripple, no numbers: only the direction each edit moves them. (x, y) is the first label's baseline.
function Meters({ x, y, width, gapX, gapY, lang }: { x: number; y: number; width: number; gapX: number; gapY: number; lang: "en" | "zh" }) {
  const L = LABELS[lang]
  const bar = (bx: number, by: number, cls: string) => (
    <>
      <rect x={bx} y={by + 14} width={width} height={10} rx={5} className="hbg-et-track" />
      <rect x={bx} y={by + 14} width={width} height={10} rx={5} className={cls} style={at({ sim: T.sim, opt: T.opt })} />
    </>
  )
  return (
    <g className="et-in" style={at({ d: T.sim })}>
      <text x={x} y={y} className="hbg-et-small">{L.eff}</text>
      {bar(x, y, "hbg-et-fill et-eff")}
      <text x={x + gapX} y={y + gapY} className="hbg-et-small">{L.ripple}</text>
      {bar(x + gapX, y + gapY, "hbg-et-fill hbg-et-fill-muted et-rip")}
    </g>
  )
}

const R1 = "L708,208 L720,232 L732,208 L744,232 L756,208 L760,220"
// The current's route, in straight lines and curves only (components/hero-bg/flow.tsx): each turn of the coil, a
// half circle of radius 20, as one cubic curve.
const turn = (x: number) => `C${x},193.3 ${x + 40},193.3 ${x + 40},220`
const pulse = (via: string) =>
  `M160,220 L520,220 ${turn(520)} ${turn(560)} ${turn(600)} ${turn(640)} L700,220 ${via} L900,220 L900,260 L885,270 L915,285 L885,300 L915,315 L885,330 L900,340 L900,420`

// The circuit in its own units (x 130..915)
function Circuit({ box }: { box: readonly [number, number] }) {
  return (
    <>
      {/* beat 1: the parts, in three groups: source, ground and switch; rectifier, coil and R1; output */}
      <In on={T.a}>
        <line x1={160} y1={220} x2={160} y2={300} />
        <line x1={130} y1={300} x2={190} y2={300} />
        <line x1={145} y1={318} x2={175} y2={318} />
        <line x1={160} y1={318} x2={160} y2={420} />
        <line x1={160} y1={420} x2={900} y2={420} />
        <line x1={160} y1={220} x2={300} y2={220} />
        <line x1={372} y1={220} x2={470} y2={220} />
        {/* the switch's two contacts, so a closed switch still reads as a switch */}
        <circle cx={300} cy={220} r={6} className="hbg-et-contact" />
        <circle cx={372} cy={220} r={6} className="hbg-et-contact" />
      </In>
      {/* the switch is open while the parts go in and closes when the simulation starts, so the current never runs
          through an open switch (Niko, 2026-11-30): the open blade fades out as the closed one fades in */}
      <g className="et-gone" style={at({ d: T.a, out: T.sim })}>
        <line x1={300} y1={220} x2={360} y2={190} />
      </g>
      <g className="et-in" style={at({ d: T.sim })}>
        <line x1={300} y1={220} x2={372} y2={220} />
      </g>
      <In on={T.b}>
        {/* the rectifier's leads stay through the swap */}
        <line x1={470} y1={220} x2={470} y2={290} />
        <line x1={470} y1={330} x2={470} y2={420} />
        <line x1={470} y1={220} x2={520} y2={220} />
        <path d="M520,220 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0 a20,20 0 0 1 40,0" />
        <line x1={680} y1={220} x2={700} y2={220} />
      </In>
      <Cut on={T.b}>
        <path d="M450,330 L490,330 L470,290 Z" />
        <line x1={450} y1={290} x2={490} y2={290} />
      </Cut>
      {/* R1: a series resistor the first draft carries */}
      <Cut on={T.b}>
        <path d={`M700,220 ${R1}`} />
      </Cut>
      <In on={T.c}>
        <line x1={760} y1={220} x2={780} y2={220} />
        <line x1={780} y1={220} x2={780} y2={300} />
        <line x1={750} y1={300} x2={810} y2={300} />
        <line x1={750} y1={318} x2={810} y2={318} />
        <line x1={780} y1={318} x2={780} y2={420} />
        <line x1={780} y1={220} x2={900} y2={220} />
        <path d="M900,220 L900,260 L885,270 L915,285 L885,300 L915,315 L885,330 L900,340 L900,420" />
      </In>

      {/* beat 3, the edit: the wire closes where R1 was, a MOSFET (drain up, gate to the right) replaces the diode,
          and C2 goes in parallel, which cuts the ripple */}
      <In on={T.opt} added>
        <line x1={700} y1={220} x2={760} y2={220} />
      </In>
      <In on={T.opt + 0.1} added>
        <path d="M470,290 L488,290 M470,330 L488,330" />
        <line x1={488} y1={284} x2={488} y2={336} />
        <line x1={500} y1={290} x2={500} y2={330} />
        <line x1={500} y1={310} x2={530} y2={310} />
        <path d="M488,330 L480,324 M488,330 L480,336" />
      </In>
      <In on={T.opt + 0.2} added>
        <line x1={842} y1={220} x2={842} y2={300} />
        <line x1={822} y1={300} x2={862} y2={300} />
        <line x1={822} y1={318} x2={862} y2={318} />
        <line x1={842} y1={318} x2={842} y2={420} />
      </In>

      {/* beat 2, the simulation: the switch node blinks and the current follows the wire, over each turn of the
          coil, through R1 while it is there (the two paths cross-fade at the edit), down the load. It moves by transform,
          not an animated dash, which repainted the whole circuit every frame (Niko, 2026-11-30: the phone got hot). */}
      <g className="et-in" style={at({ d: T.sim })}>
        <circle cx={470} cy={220} r={6} className="hbg-led" />
      </g>
      <g className="et-gone" style={at({ d: T.sim, out: T.opt })}>
        <Flow box={box} d={pulse(R1)} duration={2.6} samples={96} />
      </g>
      <g className="et-in" style={at({ d: T.opt })}>
        <Flow box={box} d={pulse("L760,220")} duration={2.6} samples={96} />
      </g>
    </>
  )
}

// the gate and ripple traces, scrolling; they draw in when the simulation starts and the ripple shrinks at the edit
function Traces({ x0, yGate, yRipple, period, hGate, aRipple, n }: { x0: number; yGate: number; yRipple: number; period: number; hGate: number; aRipple: number; n: number }) {
  return (
    <g className="hbg-scroll" style={{ ["--hbg-period" as string]: `-${period}px`, ["--hbg-dur" as string]: "1.6s" }}>
      <path d={square(x0, yGate, period, hGate, n)} className="hbg-draw hbg-line-strong" pathLength={1} style={{ animationDelay: `${T.sim}s` }} />
      <g className="hbg-et-amp et-amp" style={at({ opt: T.opt })}>
        <path d={triangle(x0, yRipple, period, aRipple, n)} className="hbg-draw hbg-accent-line" pathLength={1} style={{ animationDelay: `${T.sim + 0.4}s` }} />
      </g>
    </g>
  )
}

// Two layouts: portrait on phones (circuit at full width, status above it, meters and taller traces under it) and
// landscape on wider screens (circuit on the right, status and meters on the left above the Voltecx name, traces
// across the whole frame), so each fills its frame. The scene remounts each time Voltecx is featured, which restarts it.
export default function ETecxBg() {
  const { language } = useLanguage()
  const lang = language === "zh" ? "zh" : "en"
  return (
    <>
      <svg className="hbg-svg md:hidden" viewBox="100 30 840 940" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
        <defs>
          <clipPath id="hbg-et-p">
            <rect x={100} y={30} width={840} height={940} />
          </clipPath>
        </defs>
        <g className="hbg-schematic">
          <Status x={142} y={129} tx={168} ty={140} lang={lang} />
          <Circuit box={[840, 940]} />
          <Meters x={130} y={482} width={340} gapX={445} gapY={0} lang={lang} />
        </g>
        <g clipPath="url(#hbg-et-p)">
          <Traces x0={100} yGate={690} yRipple={860} period={W * 1.5} hGate={110} aRipple={75} n={9} />
        </g>
      </svg>
      <svg className="hbg-svg hidden md:block" viewBox="0 0 1600 880" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className="hbg-schematic" transform="translate(700 100) scale(1.05) translate(-130 -170)">
          <Circuit box={[1600, 880]} />
        </g>
        <g className="hbg-schematic" transform="translate(150 170)">
          <Status x={16} y={-12} tx={46} ty={0} lang={lang} />
          <Meters x={0} y={92} width={380} gapX={0} gapY={90} lang={lang} />
        </g>
        {/* kept above the name and buttons in the lower left */}
        <Traces x0={-80} yGate={460} yRipple={520} period={W} hGate={60} aRipple={36} n={23} />
      </svg>
    </>
  )
}
